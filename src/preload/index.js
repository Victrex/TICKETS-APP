import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  // APIs existentes
  getTickets: () => ipcRenderer.invoke('get-tickets'),
  getTicketById: (id) => ipcRenderer.invoke('get-ticket-by-id', id),
  getStatusList: () => ipcRenderer.invoke('get-status-list'),
  getCategories: () => ipcRenderer.invoke('get-categories'),
  createTicket: (ticket) => ipcRenderer.invoke('create-ticket', ticket),
  updateTicket: (ticket) => ipcRenderer.invoke('update-ticket', ticket),
  updateTicketById: (id, updates) => ipcRenderer.invoke('update-ticket-by-id', id, updates),
  deleteTicket: (id) => ipcRenderer.invoke('delete-ticket', id),

  // Nuevas APIs para progresos
  addTicketProgress: (progressData) => ipcRenderer.invoke('add-progress', progressData),
  getTicketProgress: (ticketId) => ipcRenderer.invoke('get-ticket-progress', ticketId),
  updateProgress: (progressId, progressData) =>
    ipcRenderer.invoke('update-progress', progressId, progressData),
  deleteProgress: (progressId) => ipcRenderer.invoke('delete-progress', progressId),

  // Nuevas APIs para cola de prioridades
  getPriorityQueue: () => ipcRenderer.invoke('get-priority-queue'),
  addToQueue: (ticketId) => ipcRenderer.invoke('add-to-queue', ticketId),
  removeFromQueue: (ticketId) => ipcRenderer.invoke('remove-from-queue', ticketId),
  updateQueueOrder: (queueItems) => ipcRenderer.invoke('update-queue-order', queueItems),

  // API para obtener tickets con progreso
  getTicketsWithProgress: () => ipcRenderer.invoke('get-tickets-with-progress'),
  getTicketProgressById: (progressId) =>
    ipcRenderer.invoke('get-ticket-progress-by-id', progressId),

  // Reportes
  getReportData: (params) => ipcRenderer.invoke('get-report-data', params),
  exportReportExcel: (payload) => ipcRenderer.invoke('export-report-excel', payload),
  showInFolder: (filePath) => ipcRenderer.invoke('show-in-folder', filePath),

  // APIs de ventana
  togglePanelMode: (isPanel) => ipcRenderer.send('set-panel-mode', isPanel),
  toggleZenMode: (isZen) => ipcRenderer.send('set-zen-mode', isZen),
  getCurrentMode: () => ipcRenderer.invoke('get-current-mode'),
  setMode: (mode) => ipcRenderer.send('set-mode', mode),

  // APIs de control de ventana
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
  startMouseTracking: () => ipcRenderer.send('start-mouse-tracking'),
  onMouseInside: (callback) => ipcRenderer.on('mouse-inside', (_, inside) => callback(inside))
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
