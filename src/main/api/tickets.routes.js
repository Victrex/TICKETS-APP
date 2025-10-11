import { ipcMain } from 'electron'
import { TicketService } from './tickets.api'

const ticketsRoutes = () => {
  const ticketService = new TicketService()

  //#region Gets
  ipcMain.handle('get-tickets', () => {
    return ticketService.getTickets()
  })

  ipcMain.handle('get-ticket-by-id', (event, id) => {
    return ticketService.getTicketById(id)
  })

  ipcMain.handle('get-status-list', () => {
    return ticketService.getStatusList()
  })

  ipcMain.handle('update-ticket', (event, ticket) => {
    return ticketService.updateTicket(ticket)
  })

  ipcMain.handle('get-ticket-progress', (event, ticketId) => {
    return ticketService.getTicketProgress(ticketId)
  })

  ipcMain.handle('get-ticket-progress-by-id', (event, progressId) => {
    return ticketService.getTicketProgressById(progressId)
  })

  // Ruta para obtener tickets con progreso
  ipcMain.handle('get-tickets-with-progress', () => {
    return ticketService.getTicketsWithProgress()
  })

  // Reportes
  ipcMain.handle('get-report-data', (event, params) => {
    return ticketService.getReportData(params)
  })

  // Nuevas rutas para cola de prioridades
  ipcMain.handle('get-priority-queue', () => {
    return ticketService.getPriorityQueue()
  })

  ipcMain.handle('get-categories', () => {
    return ticketService.getCategories()
  })
  //#endregion

  //#region Posts
  // Nuevas rutas para progresos
  ipcMain.handle('create-ticket', (event, ticket) => {
    return ticketService.createTicket(ticket)
  })
  ipcMain.handle('add-progress', (event, progressData) => {
    return ticketService.addTicketProgress(progressData)
  })

  ipcMain.handle('add-to-queue', (event, ticketId) => {
    return ticketService.addToQueue(ticketId)
  })

  //#endregion

  //#region Puts
  ipcMain.handle('update-ticket-by-id', (event, id, updates) => {
    return ticketService.updateTicketById(id, updates)
  })

  ipcMain.handle('update-progress', (event, progressId, progressData) => {
    return ticketService.updateProgress(progressId, progressData)
  })

  ipcMain.handle('update-queue-order', (event, queueItems) => {
    return ticketService.updateQueueOrder(queueItems)
  })
  //#endregion

  //#region Deletes
  ipcMain.handle('delete-ticket', (event, id) => {
    return ticketService.deleteTicket(id)
  })

  ipcMain.handle('remove-from-queue', (event, ticketId) => {
    return ticketService.removeFromQueue(ticketId)
  })

  ipcMain.handle('delete-progress', (event, progressId) => {
    return ticketService.deleteProgress(progressId)
  })
  //#endregion
}

export default ticketsRoutes
