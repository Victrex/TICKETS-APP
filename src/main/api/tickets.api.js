import Database from 'better-sqlite3'

export class TicketService {
  constructor(dbPath = 'mydb.sqlite') {
    this.db = new Database(dbPath)
    this.initializeTables()
  }

  // Inicializar y migrar tablas
  initializeTables() {
    try {
      // Verificar si la columna category existe en ticket_progress
      const columns = this.db.prepare('PRAGMA table_info(ticket_progress)').all()
      const hasCategory = columns.some((col) => col.name === 'category')

      if (!hasCategory) {
        console.log('Agregando columna category a ticket_progress...')
        this.db.exec('ALTER TABLE ticket_progress ADD COLUMN category TEXT DEFAULT "DEV"')
        console.log('Columna category agregada exitosamente')
      }

      // Verificar si la columna progress_date existe
      const hasProgressDate = columns.some((col) => col.name === 'progress_date')
      if (!hasProgressDate) {
        console.log('Agregando columna progress_date a ticket_progress...')
        this.db.exec(
          'ALTER TABLE ticket_progress ADD COLUMN progress_date DATETIME DEFAULT CURRENT_TIMESTAMP'
        )
        console.log('Columna progress_date agregada exitosamente')
      }
    } catch (error) {
      console.error('Error en migración de base de datos:', error)
    }
  }

  getTickets() {
    return this.db.prepare('SELECT * FROM tickets ORDER BY created_at DESC').all()
  }

  getStatusList() {
    return this.db.prepare('SELECT * FROM status').all()
  }

  getCategories() {
    return this.db.prepare('SELECT * FROM categories').all()
  }

  createTicket(ticket) {
    const stmt = this.db.prepare(
      'INSERT INTO tickets (title, description, ticket, status, priority, time_estimate, time_recorded, is_meeting, category) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    const info = stmt.run(
      ticket.title,
      ticket.description,
      ticket.ticket || null,
      ticket.status || 3, // Valor por defecto 3 (Hecho) si no se proporciona
      ticket.priority || 1,
      ticket.time_estimate || null,
      ticket.time_recorded || null,
      ticket.is_meeting || 0,
      ticket.category || null
    )
    return { id: info.lastInsertRowid, ...ticket }
  }

  updateTicket(ticket) {
    return this.db
      .prepare(
        'UPDATE tickets SET title = ?, description = ?, ticket = ?, status = ?, priority = ?, time_estimate = ?, time_recorded = ?, is_meeting = ?, category = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      )
      .run(
        ticket.title,
        ticket.description,
        ticket.ticket,
        ticket.status,
        ticket.priority,
        ticket.time_estimate,
        ticket.time_recorded,
        ticket.id,
        ticket.is_meeting,
        ticket.category
      )
  }

  updateTicketById(id, updates) {
    const fields = Object.keys(updates)
      .map((key) => `${key} = ?`)
      .join(', ')
    const values = Object.values(updates)
    values.push(id)

    return this.db
      .prepare(`UPDATE tickets SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .run(...values)
  }

  deleteTicket(id) {
    // Primero eliminar de la cola de prioridades
    this.db.prepare('DELETE FROM priority_queue WHERE ticket_id = ?').run(id)
    // Luego eliminar el ticket (los progresos se eliminan automáticamente por CASCADE)
    return this.db.prepare('DELETE FROM tickets WHERE id = ?').run(id)
  }

  // Métodos para manejar progresos
  addTicketProgress(progressData) {
    const stmt = this.db.prepare(
      'INSERT INTO ticket_progress (ticket_id, progress_description, hours_worked, time_recorded, percentage_completed, category) VALUES (?, ?, ?, ?, ?, ?)'
    )
    const info = stmt.run(
      progressData.ticket_id,
      progressData.progress_description,
      progressData.hours_worked || 0,
      progressData.time_recorded || '00:00:00',
      progressData.percentage_completed || 0,
      progressData.category || null
    )
    return { id: info.lastInsertRowid, ...progressData }
  }

  getTicketProgress(ticketId) {
    return this.db
      .prepare(
        `SELECT t.*, c.name as category_name
        FROM ticket_progress t
        JOIN categories c ON t.category = c.id
        WHERE ticket_id = ? ORDER BY created_at DESC`
      )
      .all(ticketId)
  }

  getTicketProgressById(progressId) {
    return this.db.prepare('SELECT * FROM ticket_progress WHERE id = ?').get(progressId)
  }

  updateProgress(progressId, progressData) {
    return this.db
      .prepare(
        'UPDATE ticket_progress SET progress_description = ?, category = ?, hours_worked = ?, time_recorded = ?, percentage_completed = ? WHERE id = ?'
      )
      .run(
        progressData.progress_description,
        progressData.category,
        progressData.hoursWorked || progressData.hours_worked || 0,
        progressData.timeRecorded || progressData.time_recorded || '00:00:00',
        progressData.percentageCompleted || progressData.percentage_completed || 0,
        progressId
      )
  }

  deleteProgress(progressId) {
    return this.db.prepare('DELETE FROM ticket_progress WHERE id = ?').run(progressId)
  }

  // Métodos para la cola de prioridades
  getPriorityQueue() {
    return this.db
      .prepare(
        `
      SELECT pq.id as queue_id, pq.queue_position, pq.added_date, t.*, c.name as category_name
      FROM priority_queue pq 
      JOIN tickets t ON pq.ticket_id = t.id
      JOIN categories c ON t.category = c.id
      ORDER BY pq.queue_position ASC
    `
      )
      .all()
  }

  addToQueue(ticketId) {
    // Verificar si ya está en la cola
    const existing = this.db
      .prepare('SELECT id FROM priority_queue WHERE ticket_id = ?')
      .get(ticketId)
    if (existing) {
      return { error: 'Ticket already in queue' }
    }

    // Obtener la siguiente posición
    const maxPosition = this.db
      .prepare('SELECT MAX(queue_position) as max_pos FROM priority_queue')
      .get()
    const nextPosition = (maxPosition.max_pos || 0) + 1

    const stmt = this.db.prepare(
      'INSERT INTO priority_queue (ticket_id, queue_position) VALUES (?, ?)'
    )
    const info = stmt.run(ticketId, nextPosition)
    return { id: info.lastInsertRowid, ticket_id: ticketId, queue_position: nextPosition }
  }

  removeFromQueue(ticketId) {
    const result = this.db.prepare('DELETE FROM priority_queue WHERE ticket_id = ?').run(ticketId)
    // Reordenar las posiciones
    this.reorderQueue()
    return result
  }

  updateQueueOrder(queueItems) {
    const updateStmt = this.db.prepare(
      'UPDATE priority_queue SET queue_position = ? WHERE ticket_id = ?'
    )

    this.db.transaction(() => {
      queueItems.forEach((item, index) => {
        updateStmt.run(index + 1, item.ticket_id || item.id)
      })
    })()
  }

  reorderQueue() {
    const items = this.db.prepare('SELECT * FROM priority_queue ORDER BY queue_position ASC').all()
    const updateStmt = this.db.prepare('UPDATE priority_queue SET queue_position = ? WHERE id = ?')

    this.db.transaction(() => {
      items.forEach((item, index) => {
        updateStmt.run(index + 1, item.id)
      })
    })()
  }

  // Método para obtener tickets con su progreso más reciente
  getTicketsWithProgress() {
    return this.db
      .prepare(
        `
      SELECT 
        t.*,
        tp.percentage_completed as latest_progress,
        tp.progress_date as latest_progress_date,
        COUNT(tp2.id) as total_progress_entries
      FROM tickets t
      LEFT JOIN ticket_progress tp ON t.id = tp.ticket_id 
      LEFT JOIN ticket_progress tp2 ON t.id = tp2.ticket_id
      WHERE tp.created_at = (
        SELECT MAX(created_at) FROM ticket_progress WHERE ticket_id = t.id
      ) OR tp.id IS NULL
      GROUP BY t.id
      ORDER BY t.created_at DESC
    `
      )
      .all()
  }
}
