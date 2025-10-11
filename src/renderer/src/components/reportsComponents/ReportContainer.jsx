import { useState, useContext } from 'react'
import {
  Box,
  Paper,
  Typography,
  Alert,
  Snackbar,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  useTheme,
  useMediaQuery,
  Link
} from '@mui/material'
// (Eliminados ExpandMoreIcon / ExpandLessIcon no usados)
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
import ReportFilters from './ReportFilters'
import ReportActions from './ReportActions'
import TicketsForm from '../TicketsForm'
import { AppContext } from '../../context/AppContext'
// ====================== Helpers restaurados ======================
function applyCustomColumn(data, customColumn) {
  if (!customColumn?.name || !customColumn?.formula) return data
  const { name, formula } = customColumn
  function safe(expr, vars) {
    try {
      const cleaned = expr.replace(/[^-+*/()., ?<>=!%&|^~\w\s]/g, '')
      return Function(...Object.keys(vars), `return ${cleaned}`)(...Object.values(vars))
    } catch {
      return ''
    }
  }
  return data.map((row) => ({ ...row, [name]: safe(formula, row) }))
}

const arrayBufferToBase64 = (arrayBuffer) => {
  let binary = ''
  const bytes = new Uint8Array(arrayBuffer)
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}
const ReportContainer = () => {
  const theme = useTheme()
  const isXs = useMediaQuery(theme.breakpoints.down('sm'))
  const isMdDown = useMediaQuery(theme.breakpoints.down('md'))
  const [showFilters] = useState(!isMdDown)
  const [filters, setFilters] = useState(null)
  // Eliminados statusOptions y categoryOptions al usarse solo modo detalle sin filtros por ahora
  const [rawData, setRawData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customColumn] = useState(null) // desactivado setCustomColumn por no usarse aún
  const [exportInfo, setExportInfo] = useState({ open: false, path: '', error: '' })
  const [showZeros] = useState(false)
  const [stickyColumns, setStickyColumns] = useState(true) // Estado para controlar sticky de "Actividades Ejecutadas"
  const [showHistoricalForm, setShowHistoricalForm] = useState(false) // Estado para mostrar formulario de ticket histórico
  const { setMainView, setSelectedTicket, setShowDetails } = useContext(AppContext)
  // Configuración fija de columnas (mantener consistencia con uso posterior)
  const categoryColWidth = 140
  const detailColMin = 320
  const dayColWidth = 68

  // Días libres (sábado=6, domingo=0)
  const freeWeekdays = [6, 0]

  const getColMinWidth = (cIdx) => {
    if (cIdx === 0) return categoryColWidth
    if (cIdx === 1) return detailColMin
    if (cIdx >= 2 && cIdx < 2 + dateRange.length) return dayColWidth
    return 120
  }

  // (Eliminado loadLookups: ya no se usan catálogos aquí y no existe window.api.getReportLookups)

  const loadData = async () => {
    if (!filters) return
    setLoading(true)
    setError('')
    try {
      const data = await window.api.getReportData({
        mode: filters.mode,
        startDate: filters.startDate,
        endDate: filters.endDate,
        statusIds: filters.statusIds,
        categoryIds: filters.categoryIds,
        includeTicketsWithoutProgress: filters.includeTicketsWithoutProgress
      })
      setRawData(data)
    } catch (e) {
      console.error(e)
      setError('Error cargando datos')
    } finally {
      setLoading(false)
    }
  }

  // Función para navegar al detalle del ticket
  const handleTicketClick = async (ticketId) => {
    try {
      // Obtener el ticket completo del backend
      const ticket = await window.api.getTicketById(ticketId)
      if (ticket) {
        // Establecer el ticket seleccionado
        setSelectedTicket(ticket)
        // Mostrar la vista de detalles
        setShowDetails(true)
        // Cambiar a la vista de tickets (esto renderiza TicketManager)
        setMainView('tickets')
      }
    } catch (error) {
      console.error('Error obteniendo ticket:', error)
    }
  }

  // =================== Transformación a formato Gantt =====================
  const dateRange = (() => {
    if (!filters?.startDate || !filters?.endDate) return []
    const start = dayjs(filters.startDate)
    const end = dayjs(filters.endDate)
    const days = []
    let cursor = start
    while (cursor.isBefore(end) || cursor.isSame(end, 'day')) {
      days.push(cursor.format('YYYY-MM-DD'))
      cursor = cursor.add(1, 'day')
    }
    return days
  })()

  const ticketMap = {}
  rawData.forEach((r, idx) => {
    // Clave única por progreso para evitar sobrescritura cuando hay múltiples progresos del mismo ticket
    const ticketId = r.ticket_id
    const progressKey = r.id ? `${ticketId}_${r.id}` : `${ticketId}_row_${idx}`
    // Cada progreso será una fila independiente
    const d = dayjs(r.progress_date).format('YYYY-MM-DD')
    const hours = Number(r.hours_worked || 0)
    ticketMap[progressKey] = {
      ticket_id: ticketId,
      ticket_code: r.ticket_code || ticketId,
      category: r.category_name || 'Sin categoría',
      latest_description: r.progress_description || '',
      latest_date: r.progress_date,
      perDay: { [d]: hours },
      total_hours: hours
    }
  })

  const ganttRowsBase = Object.values(ticketMap).map((t) => {
    const isMeetingLike = ['Daily', 'Reunión'].includes(t.category)
    const baseDescription = t.latest_description || ''
    const detailText = isMeetingLike
      ? `${t.category}: ${baseDescription}` // usar nombre de categoría, sin número ni sufijo
      : `${t.ticket_code}: ${baseDescription} T${t.ticket_code}`
    const row = {
      ticket_id: t.ticket_id, // Agregar ticket_id para navegación
      category: t.category,
      detail: detailText
    }
    dateRange.forEach((d) => {
      row[d] = t.perDay[d] ? Number(t.perDay[d].toFixed(2)) : 0
    })
    row.total_hours = Number(t.total_hours.toFixed(2))
    return row
  })

  const preparedRows = applyCustomColumn(ganttRowsBase, customColumn)

  // Totales por día y total general
  const dayTotals = dateRange.map((d) =>
    preparedRows.reduce((acc, r) => acc + (Number(r[d]) || 0), 0)
  )
  const grandTotal = dayTotals.reduce((a, b) => a + b, 0)

  dayjs.locale('es')
  const gridColumns = [
    { field: 'category', headerName: 'Categoría', width: categoryColWidth },
    { field: 'detail', headerName: 'Detalle Actividad', minWidth: detailColMin },
    ...dateRange.map((d) => ({ field: d, headerName: dayjs(d).format('DD'), width: dayColWidth })),
    { field: 'total_hours', headerName: 'Horas Totales', width: 120 },
    ...(customColumn?.name
      ? [
          {
            field: customColumn.name,
            headerName: customColumn.name,
            width: 140
          }
        ]
      : [])
  ]

  // secondHeader ya no se usa tras la reestructuración del encabezado

  const exportExcel = async () => {
    if (!preparedRows.length) return
    const { default: ExcelJS } = await import('exceljs')
    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet('Reporte')

    // Colores claros solicitados
    const COLOR_MAIN = 'C5C5C5'
    // Colores para días (libres vs laborales)
    // const COLOR_DAY_WORK_NUM = 'FFF2F4F7' // (no usado tras simplificación)
    const COLOR_DAY_WORK_NAME = 'FFE9EDF2' // nombre día laboral (antes COLOR_DAY_NAME)
    // const COLOR_DAY = 'FFF8FAFC'
    // Días libres más oscuros
    // const COLOR_DAY_FREE_NUM = 'C5C5C5' // (no usado tras simplificación)
    const COLOR_DAY_FREE_NAME = 'C5C5C5' // antes F1F5F9
    // const COLOR_DAY_NAME = 'FFEFF4F8'
    const COLOR_TOTAL_BG = 'C5C5C5'
    const BLACK = 'FF000000'

    // Cabecera de dos filas:
    // Fila 1: merge (1-2) => 'Actividades Ejecutadas'; merge (3 .. 2+dateRange.length) => 'Rango de Fechas'
    const mergedSpan = 2 + dateRange.length // para colorear bloque principal
    const headerTop = [
      'Actividades Ejecutadas', // col 1
      '', // col 2 (merge con col1)
      '', // col 3 inicio bloque días
      ...Array(Math.max(dateRange.length - 1, 0)).fill(''), // resto días
      'Horas Totales',
      ...(customColumn?.name ? [customColumn.name] : [])
    ]
    const headerBottom = [
      'ID Actividad',
      'Detalle de la Actividad',
      ...dateRange.map((d) => dayjs(d).format('DD')),
      '', // debajo de Horas Totales (vertical merge)
      ...(customColumn?.name ? [''] : [])
    ]
    ws.addRow(headerTop)
    ws.addRow(headerBottom)
    // Merges nuevos: (1,1)-(1,2) 'Actividades Ejecutadas'; (1,3)-(1,2+dateRange.length) 'Rango de Fechas'
    ws.mergeCells(1, 1, 1, 2)
    ws.mergeCells(1, 3, 1, 2 + dateRange.length)
    const totalsColIndex = 2 + dateRange.length + 1
    ws.mergeCells(1, totalsColIndex, 2, totalsColIndex)
    if (customColumn?.name) {
      const customColIndex = totalsColIndex + 1
      ws.mergeCells(1, customColIndex, 2, customColIndex)
    }

    // Flags de días libres para colorear
    const freeDayFlags = dateRange.map((d) => freeWeekdays.includes(dayjs(d).day()))

    // Estilos encabezados
    const h1 = ws.getRow(1)
    const h2 = ws.getRow(2)
    h1.height = 20
    h2.height = 18
    // Primera fila: todo el bloque 'Actividades Ejecutadas' mismo color y centrado
    h1.eachCell((cell, colNumber) => {
      const isInsideBlock = colNumber <= mergedSpan
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isInsideBlock ? COLOR_MAIN : COLOR_TOTAL_BG }
      }
      cell.font = { color: { argb: BLACK }, bold: true }
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
      }
    })
    // Segunda fila: ID / Detalle centrados; días coloreados según libres
    h2.eachCell((cell, colNumber) => {
      const dateStart = 3
      const isDateCol = colNumber >= dateStart && colNumber < dateStart + dateRange.length
      const idx = colNumber - dateStart
      const isFree = isDateCol ? freeDayFlags[idx] : false
      const fill = isDateCol ? (isFree ? COLOR_DAY_FREE_NAME : COLOR_DAY_WORK_NAME) : COLOR_MAIN
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: fill }
      }
      cell.font = { color: { argb: BLACK }, bold: true }
      const centerCols = colNumber <= 2 || isDateCol
      cell.alignment = {
        vertical: 'middle',
        horizontal: centerCols ? 'center' : 'center',
        wrapText: true
      }
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
      }
    })

    // Filas datos
    preparedRows.forEach((r) => {
      const record = [
        r.category,
        r.detail,
        ...dateRange.map((d) => {
          const val = r[d]
          return val > 0 ? val : showZeros ? 0 : ''
        }),
        r.total_hours, // Total fila siempre visible
        ...(customColumn?.name ? [r[customColumn.name] ?? ''] : [])
      ]
      const row = ws.addRow(record)
      dateRange.forEach((_, idx) => {
        const c = row.getCell(3 + idx)
        const isFree = freeDayFlags[idx]
        c.alignment = { vertical: 'middle', horizontal: 'center' }
        c.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: isFree ? COLOR_DAY_FREE_NAME : 'FFFAFBFC' }
        }
      })
      row.eachCell((cell, colNumber) => {
        if (colNumber === 1 || colNumber === 2) {
          cell.alignment = { vertical: 'top', horizontal: 'left', wrapText: true }
        }
        if (colNumber > 2 + dateRange.length) {
          cell.alignment = { vertical: 'middle', horizontal: 'center' }
        }
        cell.font = { color: { argb: BLACK } }
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
        }
      })
    })

    // ==== Fila de totales (igual que en la UI) ====
    if (preparedRows.length) {
      const totalsRowValues = []
      // category col => 'TOTAL'
      totalsRowValues.push('TOTAL')
      // detail col => vacío
      totalsRowValues.push('')
      // date columns
      dateRange.forEach((d, i) => {
        const val = Number(dayTotals[i].toFixed(2))
        totalsRowValues.push(val > 0 ? val : showZeros ? 0 : '')
      })
      // total_hours column
      totalsRowValues.push(Number(grandTotal.toFixed(2)))
      // custom column (si existe) -> vacío
      if (customColumn?.name) totalsRowValues.push('')

      const totalRow = ws.addRow(totalsRowValues)
      totalRow.eachCell((cell, colNumber) => {
        const isDateCol = colNumber >= 3 && colNumber < 3 + dateRange.length
        const idx = colNumber - 3
        const isFree = isDateCol ? freeDayFlags[idx] : false
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: {
            argb: isDateCol ? (isFree ? COLOR_DAY_FREE_NAME : COLOR_DAY_WORK_NAME) : COLOR_TOTAL_BG
          }
        }
        cell.font = { color: { argb: BLACK }, bold: true }
        cell.alignment = { vertical: 'middle', horizontal: colNumber <= 2 ? 'left' : 'center' }
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
        }
      })
    }

    // Bordes en TODAS las celdas del rango usado (incluyendo celdas sin valor para que se vea la grilla completa)
    const BORDER_ALL = {
      top: { style: 'thin', color: { argb: '000000' } },
      left: { style: 'thin', color: { argb: '000000' } },
      bottom: { style: 'thin', color: { argb: '000000' } },
      right: { style: 'thin', color: { argb: '000000' } }
    }
    const totalCols = 2 + dateRange.length + 1 + (customColumn?.name ? 1 : 0)
    ws.eachRow((row) => {
      for (let c = 1; c <= totalCols; c++) {
        const cell = row.getCell(c)
        cell.border = BORDER_ALL
      }
    })
    ws.views = [{ state: 'frozen', ySplit: 2, xSplit: 2 }]
    ws.columns.forEach((col, idx) => {
      if (idx === 0) col.width = Math.round(categoryColWidth / 8)
      else if (idx === 1) col.width = Math.round(detailColMin / 8)
      else if (idx >= 2 && idx < 2 + dateRange.length) col.width = Math.round(dayColWidth / 8)
      else col.width = 16
    })
    const buf = await wb.xlsx.writeBuffer()
    const base64 = arrayBufferToBase64(buf)
    const result = await window.api.exportReportExcel({
      defaultFileName: `Reporte-Gantt-${filters.startDate}-${filters.endDate}.xlsx`,
      bufferBase64: base64
    })
    if (!result.canceled && result.filePath) {
      setExportInfo({ open: true, path: result.filePath, error: '' })
      window.api.showInFolder(result.filePath)
    } else if (result.error) setExportInfo({ open: true, path: '', error: result.error })
  }

  const openExportFolder = () => {
    if (exportInfo.path) window.api.showInFolder(exportInfo.path)
  }

  // Ancho mínimo calculable si se necesita para layouts externos
  // const minTableWidth = categoryColWidth + detailColMin + dateRange.length * dayColWidth + 320

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={1}
      sx={{
        p: 2,
        width: '100%',
        boxSizing: 'border-box',
        height: 'calc(100vh - 100px)',
        overflow: 'hidden',
        overflowY: 'visible',
        overflowX: 'hidden',
        background: 'radial-gradient(circle at 20% 20%, rgba(59,130,246,0.08), transparent 60%)'
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          background: 'linear-gradient(145deg, rgba(30,35,42,0.85), rgba(22,25,29,0.9))',
          border: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(8px)',
          boxShadow: '0 8px 28px -12px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.04)'
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button
            size="small"
            startIcon={<ArrowBackIcon />}
            onClick={() => setMainView('tickets')}
            sx={{
              textTransform: 'none',
              fontWeight: 500,
              letterSpacing: '.5px',
              px: 1.5,
              borderRadius: 2,
              background: 'linear-gradient(130deg,#10b981,#059669,#0ea5e9)',
              color: '#fff',
              boxShadow: '0 4px 18px -6px rgba(0,0,0,0.55)',
              '&:hover': {
                background: 'linear-gradient(130deg,#059669,#0ea5e9,#10b981)',
                boxShadow: '0 6px 22px -8px rgba(0,0,0,0.65)'
              }
            }}
          >
            Regresar
          </Button>
          <Typography
            variant="h6"
            sx={{
              m: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              fontWeight: 600,
              letterSpacing: '.5px',
              fontSize: isXs ? 16 : 20,
              background:
                'linear-gradient(90deg,rgba(59,130,246,0.55),rgba(99,102,241,0.6),rgba(16,185,129,0.55))',
              WebkitBackgroundClip: 'text',
              color: 'transparent'
            }}
          >
            Reportes
          </Typography>
        </Stack>
        <ReportActions
          onLoad={loadData}
          disabledLoad={false}
          onExport={exportExcel}
          disabledExport={!preparedRows.length}
          onCreateHistorical={() => setShowHistoricalForm(true)}
          stickyColumns={stickyColumns}
          onStickyToggle={(e) => setStickyColumns(e.target.checked)}
        />
      </Paper>
      {showFilters && (
        <Box>
          <Paper
            variant="outlined"
            sx={{
              p: 2.2,
              mb: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              borderRadius: 3,
              background: 'linear-gradient(145deg, rgba(36,40,47,0.85), rgba(18,20,23,0.9))',
              border: '1px solid rgba(255,255,255,0.07)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 6px 28px -10px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.05)'
            }}
          >
            <Stack direction={isMdDown ? 'column' : 'row'} spacing={2} flexWrap="wrap">
              <Box flex={1} minWidth={260}>
                <ReportFilters
                  value={filters}
                  onChange={(f) => setFilters({ ...f, mode: 'detail' })}
                />
              </Box>
              {/* <Box flex={1} minWidth={260}>
                <ReportColumnsConfigurator
                  mode={'detail'}
                  onColumnsChange={() => {}}
                  onCustomColumnChange={setCustomColumn}
                />
              </Box> */}
            </Stack>
            {error && (
              <Alert severity="error" sx={{ mt: 1 }}>
                {error}
              </Alert>
            )}
            <Typography
              variant="caption"
              sx={{
                mt: 0.5,
                color: 'rgba(255,255,255,0.55)',
                letterSpacing: '.5px'
              }}
            >
              Días libres: {freeWeekdays.map((d) => dayjs().day(d).format('dddd')).join(', ')}
            </Typography>
          </Paper>
        </Box>
      )}
      <Paper
        variant="outlined"
        sx={{
          position: 'relative',
          p: 0,
          display: 'block',
          background: 'transparent',
          boxShadow: 'none'
        }}
      >
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
          <TableContainer sx={{ overflowY: 'visible' }}>
            <Table size="small" stickyHeader>
              <TableHead>
                {/* Fila 1: celda combinada para Actividades Ejecutadas, días (número), totales/custom */}
                <TableRow>
                  <TableCell
                    colSpan={2}
                    rowSpan={2}
                    align="left"
                    sx={{
                      top: 0,
                      position: stickyColumns ? 'sticky' : 'static',
                      textAlign: 'center',
                      left: stickyColumns ? 0 : 'auto',
                      zIndex: stickyColumns ? 4 : 1,
                      background: '#1f2937',
                      color: '#fff',
                      fontWeight: 600,
                      borderRight: '1px solid #374151',
                      minWidth: categoryColWidth + detailColMin
                    }}
                  >
                    Actividades Ejecutadas
                  </TableCell>
                  <TableCell
                    colSpan={dateRange.length + 1}
                    align="center"
                    sx={{
                      top: 0,
                      position: 'sticky',
                      zIndex: 2,
                      background: '#1f2937',
                      color: '#fff',
                      fontWeight: 600,
                      borderRight: '1px solid #374151',
                      minWidth: dateRange.length * dayColWidth
                    }}
                  ></TableCell>
                </TableRow>
                <TableRow>
                  {dateRange.map((d) => {
                    const isFree = freeWeekdays.includes(dayjs(d).day())
                    return (
                      <TableCell
                        key={d + '-num'}
                        align="center"
                        sx={{
                          top: 0,
                          position: 'sticky',
                          zIndex: 2,
                          background: isFree ? '#374151' : '#1f2937',
                          color: '#fff',
                          fontWeight: 600,
                          borderRight: '1px solid #374151',
                          minWidth: dayColWidth
                        }}
                      >
                        {dayjs(d).format('DD')}
                      </TableCell>
                    )
                  })}
                  {/* Columna Horas Totales */}
                  <TableCell
                    rowSpan={2}
                    align="center"
                    sx={{
                      top: 0,
                      position: 'sticky',
                      background: '#1f2937',
                      color: '#fff',
                      fontWeight: 600,
                      zIndex: 2,
                      borderRight: '1px solid #374151',
                      minWidth: 120
                    }}
                  >
                    Horas Totales
                  </TableCell>
                  {customColumn?.name && (
                    <TableCell
                      rowSpan={2}
                      align="center"
                      sx={{
                        top: 0,
                        position: 'sticky',
                        background: '#1f2937',
                        color: '#fff',
                        fontWeight: 600,
                        zIndex: 2,
                        borderRight: '1px solid #374151',
                        minWidth: 140
                      }}
                    >
                      {customColumn.name}
                    </TableCell>
                  )}
                </TableRow>
                {/* Fila 2: Categoría, Detalle, días (nombre semana) */}
                <TableRow>
                  <TableCell
                    align="left"
                    sx={{
                      top: 32,
                      position: stickyColumns ? 'sticky' : 'static',
                      left: stickyColumns ? 0 : 'auto',
                      zIndex: stickyColumns ? 3 : 1,
                      background: '#1f2937',
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 500,
                      borderRight: '1px solid #374151',
                      minWidth: categoryColWidth
                    }}
                  >
                    ID Actividad
                  </TableCell>
                  <TableCell
                    align="left"
                    sx={{
                      top: 32,
                      position: stickyColumns ? 'sticky' : 'static',
                      left: stickyColumns ? categoryColWidth : 'auto',
                      zIndex: stickyColumns ? 3 : 1,
                      background: '#1f2937',
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 500,
                      borderRight: '1px solid #374151',
                      minWidth: detailColMin
                    }}
                  >
                    Detalle de la Actividad
                  </TableCell>
                  {dateRange.map((d) => {
                    const isFree = freeWeekdays.includes(dayjs(d).day())
                    return (
                      <TableCell
                        key={d + '-dow'}
                        align="center"
                        sx={{
                          top: 32,
                          position: 'sticky',
                          zIndex: 2,
                          background: isFree ? '#4b5563' : '#273549',
                          color: '#f1f5f9',
                          fontSize: 11,
                          fontWeight: 500,
                          borderRight: '1px solid #374151',
                          minWidth: dayColWidth
                        }}
                      >
                        {dayjs(d).format('ddd').toUpperCase()}
                      </TableCell>
                    )
                  })}
                  {/* Las columnas Horas Totales y Custom usan rowSpan en fila 1 */}
                </TableRow>
              </TableHead>
              <TableBody>
                {preparedRows.length === 0 && filters && !loading && (
                  <TableRow>
                    <TableCell
                      colSpan={gridColumns.length}
                      align="center"
                      sx={{ fontStyle: 'italic' }}
                    >
                      Sin progresos en el rango seleccionado
                    </TableCell>
                  </TableRow>
                )}
                {preparedRows.map((r, rIdx) => (
                  <TableRow key={rIdx} hover>
                    {gridColumns.map((c, cIdx) => {
                      const val = r[c.field]
                      const isDay = dateRange.includes(c.field)
                      const isFree = isDay && freeWeekdays.includes(dayjs(c.field).day())
                      let bgColor
                      if (cIdx < 2) bgColor = '#111827'
                      else if (isDay && isFree) bgColor = '#303741'
                      else if (isDay && val > 0) bgColor = '#0f766e33'
                      else bgColor = 'transparent'
                      return (
                        <TableCell
                          key={c.field}
                          align={isDay ? 'center' : cIdx < 2 ? 'left' : 'right'}
                          sx={{
                            position: cIdx < 2 && stickyColumns ? 'sticky' : 'static',
                            left:
                              cIdx === 0 && stickyColumns
                                ? 0
                                : cIdx === 1 && stickyColumns
                                  ? categoryColWidth
                                  : 'auto',
                            background: bgColor,
                            color:
                              isDay && isFree
                                ? '#94a3b8'
                                : isDay && val > 0
                                  ? '#0ff4d7'
                                  : 'inherit',
                            padding: isXs ? '3px 4px' : '4px 6px',
                            borderRight: '1px solid #374151',
                            fontSize: 12,
                            minWidth: getColMinWidth(cIdx),
                            maxWidth: cIdx === 1 && isMdDown ? detailColMin : undefined,
                            whiteSpace: cIdx === 1 ? 'nowrap' : 'normal',
                            textOverflow: cIdx === 1 ? 'ellipsis' : 'initial',
                            overflow: cIdx === 1 ? 'hidden' : 'visible'
                          }}
                        >
                          {cIdx === 1 && r.ticket_id ? (
                            <Link
                              component="button"
                              onClick={() => handleTicketClick(r.ticket_id)}
                              sx={{
                                color: '#3b82f6',
                                textDecoration: 'none',
                                cursor: 'pointer',
                                '&:hover': {
                                  textDecoration: 'underline',
                                  color: '#60a5fa'
                                },
                                fontSize: 12,
                                textAlign: 'left',
                                display: 'block',
                                width: '100%'
                              }}
                            >
                              {val}
                            </Link>
                          ) : (
                            <>{isDay ? (val > 0 ? val : showZeros ? 0 : '') : val}</>
                          )}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))}
                {preparedRows.length > 0 && (
                  <TableRow hover>
                    {/* Celda combinada para etiqueta TOTAL */}
                    <TableCell
                      colSpan={2}
                      align="left"
                      sx={{
                        position: stickyColumns ? 'sticky' : 'static',
                        left: stickyColumns ? 0 : 'auto',
                        zIndex: stickyColumns ? 2 : 1,
                        background: '#111827',
                        color: '#fff',
                        fontWeight: 700,
                        borderRight: '1px solid #374151',
                        minWidth: categoryColWidth + detailColMin
                      }}
                    >
                      TOTAL
                    </TableCell>
                    {/* Totales por día */}
                    {dateRange.map((d, idx) => {
                      const val = Number(dayTotals[idx].toFixed(2))
                      const isFree = freeWeekdays.includes(dayjs(d).day())
                      return (
                        <TableCell
                          key={d + '-total'}
                          align="center"
                          sx={{
                            background: isFree ? '#374151' : '#1f2937',
                            color: '#0ff4d7',
                            fontWeight: 600,
                            borderRight: '1px solid #374151',
                            minWidth: dayColWidth,
                            position: 'static'
                          }}
                        >
                          {val > 0 || showZeros ? val : ''}
                        </TableCell>
                      )
                    })}
                    {/* Total general en Horas Totales */}
                    <TableCell
                      align="center"
                      sx={{
                        background: '#1f2937',
                        color: '#fff',
                        fontWeight: 700,
                        borderRight: '1px solid #374151',
                        minWidth: 120,
                        position: 'static'
                      }}
                    >
                      {Number(grandTotal.toFixed(2))}
                    </TableCell>
                    {customColumn?.name && (
                      <TableCell
                        align="center"
                        sx={{
                          background: '#1f2937',
                          color: '#fff',
                          fontWeight: 600,
                          borderRight: '1px solid #374151',
                          minWidth: 140,
                          position: 'static'
                        }}
                      />
                    )}
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Paper>
      <Snackbar
        open={exportInfo.open}
        autoHideDuration={6000}
        onClose={() => setExportInfo((p) => ({ ...p, open: false }))}
        message={
          exportInfo.error
            ? `Error exportando: ${exportInfo.error}`
            : exportInfo.path
              ? `Exportado: ${exportInfo.path}`
              : 'Exportación cancelada'
        }
        action={
          exportInfo.path ? (
            <Button size="small" onClick={openExportFolder} color="secondary" variant="contained">
              Abrir Carpeta
            </Button>
          ) : null
        }
      />
      <TicketsForm
        open={showHistoricalForm}
        setOpen={setShowHistoricalForm}
        isHistorical={true}
        onTicketCreated={loadData}
      />
    </Box>
  )
}

export default ReportContainer
