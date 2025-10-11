import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
// Usar siempre el mismo PNG como fuente única de icono (electron-builder lo reutiliza para cada plataforma)
import { join as joinPath } from 'path'
const icon = joinPath(__dirname, '../../resources/icon.png')
import Database from 'better-sqlite3'
import ticketsRoutes from './api/tickets.routes'
import { screen } from 'electron'
import { existsSync, mkdirSync, copyFileSync } from 'fs'

// Ubicación persistente de la base de datos en userData (no se borra al reinstalar)
// Windows: C:\Users\<Usuario>\AppData\Roaming\TickCoders\
// macOS: ~/Library/Application Support/TickCoders/
// Linux: ~/.config/TickCoders/
const userDataPath = app.getPath('userData')
if (!existsSync(userDataPath)) {
  mkdirSync(userDataPath, { recursive: true })
}
const dbPath = join(userDataPath, 'mydb.sqlite')

// Migración automática: si existe mydb.sqlite en el directorio viejo (raíz) y no en el nuevo, copiarlo
const oldDbPath = 'mydb.sqlite'
if (existsSync(oldDbPath) && !existsSync(dbPath)) {
  try {
    copyFileSync(oldDbPath, dbPath)
  } catch (err) {
    console.error('Error migrando base de datos:', err)
  }
}

const db = new Database(dbPath)

db.prepare(
  `CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY, 
    title TEXT, 
    description TEXT, 
    ticket TEXT, 
    status INTEGER, 
    is_meeting INTEGER DEFAULT 0,
    category INTEGER,
    priority INTEGER,
    time_estimate FLOAT,
    time_recorded FLOAT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP, 
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (status) REFERENCES status (id),
    FOREIGN KEY (category) REFERENCES categories (id)
  )`
).run()

// Tabla para los progresos de tickets
db.prepare(
  `CREATE TABLE IF NOT EXISTS ticket_progress (
    id INTEGER PRIMARY KEY,
    ticket_id INTEGER,
    progress_date TEXT DEFAULT CURRENT_TIMESTAMP,
    category INTEGER,
    progress_description TEXT,
    hours_worked REAL DEFAULT 0,
    time_recorded TIME DEFAULT '00:00:00',
    percentage_completed INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets (id) ON DELETE CASCADE,
    FOREIGN KEY (category) REFERENCES categories (id)
  )`
).run()

// Tabla para la cola de tickets priorizados
db.prepare(
  `CREATE TABLE IF NOT EXISTS priority_queue (
    id INTEGER PRIMARY KEY,
    ticket_id INTEGER UNIQUE,
    queue_position INTEGER,
    added_date TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets (id) ON DELETE CASCADE
  )`
).run()

db.prepare(
  `
  CREATE TABLE IF NOT EXISTS status (
    id INTEGER PRIMARY KEY,
    name TEXT
  )
  `
).run()

db.prepare(
  `
 CREATE TABLE IF NOT EXISTS categories (
   id INTEGER PRIMARY KEY,
   name TEXT,
   is_meeting INTEGER DEFAULT 0
 )
 `
).run()

db.prepare(
  `
  INSERT OR IGNORE INTO status (id, name) VALUES
    (1, 'Pendiente'),
    (2, 'En Progreso'),
    (3, 'Hecho'),
    (4, 'En Espera'),
    (5, 'Cancelado')
  `
).run()
db.prepare(
  `
 INSERT OR IGNORE INTO categories (id, name, is_meeting) VALUES
   (1, 'Desarrollo', 0),
   (2, 'Daily', 1),
   (3, 'Análisis', 0),
   (4, 'Reunión', 1),
   (5, 'Testing', 0),
   (6, 'Fixes', 0)
   `
).run()

function createWindow() {
  let currentMode = 'normal' // normal, panel, zen
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    icon, // usar el icono de resources para todas las plataformas
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  /*   ipcMain.handle('get-tickets', () => {
    return db.prepare('SELECT * FROM tickets').all()
  }) */

  ticketsRoutes()

  function setMode(mode) {
    currentMode = mode

    if (mode === 'panel') {
      mainWindow.setBounds({ x: 100, y: 100, width: 400, height: 700 })
      mainWindow.setAlwaysOnTop(true, 'screen-saver')
      mainWindow.setResizable(false)
      mainWindow.setFullScreenable(false)
      // Panel debe seguir visible en la barra de tareas
      mainWindow.setSkipTaskbar(false)
    } else if (mode === 'zen') {
      mainWindow.setBounds({ x: 10, y: 10, width: 200, height: 50 })
      mainWindow.setAlwaysOnTop(true, 'screen-saver')
      mainWindow.setResizable(false)
      mainWindow.setFullScreenable(false)
      mainWindow.setSkipTaskbar(true)
      mainWindow.setFullScreen(false)
    } else {
      mainWindow.setBounds({ x: 50, y: 50, width: 900, height: 670 })
      mainWindow.setAlwaysOnTop(false)
      // Modo normal siempre visible
      mainWindow.setSkipTaskbar(false)
      // Restaurar capacidades de redimensionar / fullscreen solo en modo normal
      mainWindow.setResizable(true)
      mainWindow.setFullScreenable(true)
    }
  }

  ipcMain.on('start-mouse-tracking', (event) => {
    const interval = setInterval(() => {
      if (!mainWindow) return

      const { x: mouseX, y: mouseY } = screen.getCursorScreenPoint()
      const [winX, winY] = mainWindow.getPosition()
      const [winW, winH] = mainWindow.getSize()

      const inside =
        mouseX >= winX && mouseX <= winX + winW && mouseY >= winY && mouseY <= winY + winH

      event.sender.send('mouse-inside', inside)
    }, 100) // cada 100ms

    // Limpia el intervalo si se cierra la ventana
    mainWindow.on('closed', () => clearInterval(interval))
  })

  // IPC para modo panel

  ipcMain.handle('get-current-mode', () => currentMode)
  ipcMain.on('set-mode', (event, mode) => setMode(mode))

  ipcMain.on('set-panel-mode', (event, isPanel) => {
    if (!mainWindow) return

    if (isPanel) {
      mainWindow.setBounds({ x: 100, y: 100, width: 400, height: 700 })
      mainWindow.setAlwaysOnTop(true, 'screen-saver')
      mainWindow.setResizable(false)
      mainWindow.setFullScreenable(false)
      // Mantener visible en la barra de tareas
      mainWindow.setSkipTaskbar(false)
    } else {
      mainWindow.setBounds({ x: 50, y: 50, width: 1000, height: 670 })
      mainWindow.setAlwaysOnTop(false)
      mainWindow.setResizable(true)
      mainWindow.setFullScreenable(true)
      mainWindow.setSkipTaskbar(false)
    }
  })

  ipcMain.on('set-zen-mode', (event, isZen) => {
    if (!mainWindow) return
    if (isZen) {
      mainWindow.setBounds({ x: 10, y: 10, width: 300, height: 70 })
      mainWindow.setAlwaysOnTop(true, 'screen-saver')
      mainWindow.setResizable(false)
      mainWindow.setFullScreenable(false)
      mainWindow.setSkipTaskbar(true)
      mainWindow.setFullScreen(false)
    } else {
      mainWindow.setBounds({ x: 100, y: 100, width: 400, height: 700 })
      mainWindow.setAlwaysOnTop(true, 'screen-saver')
      mainWindow.setResizable(false)
      mainWindow.setFullScreenable(false)
      // Al salir de zen, volver a mostrarse en la barra
      mainWindow.setSkipTaskbar(false)
      // Permitir que luego al cambiar a normal se pueda fullscreen
      // (se ajusta nuevamente en setMode cuando se llame a modo normal)
    }
  })

  ipcMain.on('window:minimize', () => mainWindow.minimize())
  ipcMain.on('window:maximize', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow.maximize()
    }
  })
  ipcMain.on('window:close', () => mainWindow.close())

  // Exportar Excel (recibe base64 desde renderer)
  ipcMain.handle('export-report-excel', async (event, { defaultFileName, bufferBase64 }) => {
    try {
      const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
        defaultPath: defaultFileName || 'reporte.xlsx',
        filters: [{ name: 'Excel', extensions: ['xlsx'] }]
      })
      if (canceled || !filePath) return { canceled: true }
      const fs = await import('fs')
      fs.writeFileSync(filePath, Buffer.from(bufferBase64, 'base64'))
      return { canceled: false, filePath }
    } catch (e) {
      console.error('Error exportando excel', e)
      return { canceled: true, error: e.message }
    }
  })

  ipcMain.handle('show-in-folder', (event, filePath) => {
    try {
      if (filePath) {
        shell.showItemInFolder(filePath)
        return true
      }
    } catch (e) {
      console.error('Error mostrando carpeta:', e)
    }
    return false
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Alinear AppUserModelID y nombre con electron-builder (TickCoders)
  electronApp.setAppUserModelId('com.tickcoders.app')
  app.setName('TickCoders')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
