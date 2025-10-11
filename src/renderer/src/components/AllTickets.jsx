import { useState, useMemo, useContext, useEffect } from 'react'
import PropTypes from 'prop-types'
import {
  Box,
  Typography,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  TablePagination,
  FormControl,
  InputLabel,
  Select,
  Grid,
  InputAdornment,
  Switch,
  FormControlLabel
} from '@mui/material'
import {
  MoreVert as MoreVertIcon,
  Queue as QueueIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material'
import { AppContext } from '../context/AppContext'
import { textFieldProps } from '../utils/componentsConfig/texfFieldProps'
import GradientButton from '../utils/CustomButton'
import RichTextEditor from './RichTextEditor'

const AllTickets = ({ tickets, onRefresh, onAddToQueue }) => {
  const { setSelectedTicket, setShowDetails, setActiveTab } = useContext(AppContext)
  const [anchorEl, setAnchorEl] = useState(null)
  const [menuTicket, setMenuTicket] = useState(null)
  const [editDialog, setEditDialog] = useState(false)
  const [editForm, setEditForm] = useState({
    id: null,
    title: '',
    description: '',
    status: 1,
    ticket: '',
    is_meeting: 0,
    priority: 1,
    category: 1
  })

  // Estados para búsqueda, filtrado y paginación
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [categories, setCategories] = useState([])

  // Cargar categorías al montar el componente
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const cats = await window.api.getCategories()
        setCategories(cats || [])
      } catch (error) {
        console.error('Error loading categories:', error)
      }
    }
    loadCategories()
  }, [])

  // Función para filtrar y buscar tickets
  const filteredTickets = useMemo(() => {
    let filtered = tickets.filter((ticket) => {
      const matchesSearch =
        ticket.title.toLowerCase().includes(searchText.toLowerCase()) ||
        ticket.description?.toLowerCase().includes(searchText.toLowerCase()) ||
        ticket.ticket?.toString().includes(searchText)

      const matchesStatus = statusFilter === '' || ticket.status.toString() === statusFilter
      const matchesPriority =
        priorityFilter === '' || ticket.priority?.toString() === priorityFilter

      return matchesSearch && matchesStatus && matchesPriority
    })

    return filtered
  }, [tickets, searchText, statusFilter, priorityFilter])

  // Tickets para la página actual
  const paginatedTickets = useMemo(() => {
    const startIndex = page * rowsPerPage
    return filteredTickets.slice(startIndex, startIndex + rowsPerPage)
  }, [filteredTickets, page, rowsPerPage])

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleClearSearch = () => {
    setSearchText('')
    setStatusFilter('')
    setPriorityFilter('')
    setPage(0)
  }

  const handleMenuOpen = (event, ticket) => {
    setAnchorEl(event.currentTarget)
    setMenuTicket(ticket)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setMenuTicket(null)
  }

  const handleAddToQueue = async () => {
    if (!menuTicket) return
    try {
      if (menuTicket.status === 3) {
        // Si el ticket está "Hecho", actualizar su estado a "Pendiente" antes de agregar a la cola
        await window.api.updateTicketById(menuTicket.id, { status: 1 })
        await onRefresh()
      }
      await onAddToQueue(menuTicket.id)
    } catch (error) {
      console.error('Error adding ticket to queue:', error)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    setEditForm({
      id: menuTicket.id, // Agregar el ID explícitamente
      title: menuTicket.title,
      description: menuTicket.description || '',
      status: menuTicket.status,
      ticket: menuTicket.ticket || '',
      is_meeting: menuTicket.is_meeting || 0,
      priority: menuTicket.priority || 1,
      category: menuTicket.category || 1
    })
    setEditDialog(true)
    handleMenuClose()
  }

  const handleSaveEdit = async () => {
    try {
      const updatedTicket = {
        ...menuTicket,
        ...editForm
      }

      const result = await window.api.updateTicket(updatedTicket)
      if (result.changes === 0) {
        console.warn('⚠️ No se actualizó ninguna fila. Verificar si el ID existe o si hay cambios reales.')
      }
      setEditDialog(false)
      onRefresh()
    } catch (error) {
      console.error('❌ Error updating ticket:', error)
    }
  }

  const handleDelete = async () => {
    if (!menuTicket) return
    try {
      await window.api.deleteTicket(menuTicket.id)
      onRefresh()
    } catch (error) {
      console.error('Error deleting ticket:', error)
    }
    handleMenuClose()
  }

  // getStatusColor removido (estilizado custom aplicado en tabla)

  const getStatusText = (status) => {
    const statuses = {
      1: 'Pendiente',
      2: 'En Progreso',
      3: 'Hecho',
      4: 'En Espera',
      5: 'Cancelado'
    }
    return statuses[status] || 'Desconocido'
  }

  const getPriorityText = (priority) => {
    const priorities = {
      1: 'Baja',
      2: 'Media',
      3: 'Alta',
      4: 'Crítica'
    }
    return priorities[priority] || 'Sin prioridad'
  }

  function stripHtmlTagsAndImages(html) {
    if (!html) return ''
    // 1. Elimina imágenes
    const withoutImages = html.replace(/<img[^>]*>/gi, '')
    // 2. Elimina cualquier etiqueta HTML restante
    const cleanText = withoutImages.replace(/<[^>]*>?/gm, '')
    // 3. Elimina espacios extras o saltos de línea
    return cleanText.trim()
  }

  const handleViewDetails = () => {
    if (!menuTicket) return
    // Establecer el ticket seleccionado en el contexto global
    setSelectedTicket(menuTicket)
    // Cambiar a la pestaña de detalles (tab 0 = HomeTickets que muestra TicketDetails)
    setActiveTab(0)
    // Mostrar la vista de detalles
    setShowDetails(true)
    handleMenuClose()
  }

  // getPriorityColor removido (estilizado custom aplicado en tabla)

  const anyFilterApplied = Boolean(searchText || statusFilter || priorityFilter)

  return (
    <Box sx={{ position: 'relative', maxHeight: 'calc(100vh - 250px)', overflow: 'auto' }}>
      <Typography
        variant="h6"
        mb={2}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          fontWeight: 600,
          letterSpacing: '.5px',
          background:
            'linear-gradient(90deg,rgba(59,130,246,0.5),rgba(99,102,241,0.6),rgba(16,185,129,0.55))',
          WebkitBackgroundClip: 'text',
          color: 'transparent'
        }}
      >
        Todos los Tickets
        <Typography
          component="span"
          variant="caption"
          sx={{
            background: 'rgba(59,130,246,0.15)',
            px: 1,
            py: 0.3,
            borderRadius: '6px',
            fontWeight: 500,
            color: 'rgba(255,255,255,0.8)',
            letterSpacing: '.5px'
          }}
        >
          {filteredTickets.length} / {tickets.length}
        </Typography>
      </Typography>

      {/* Barra de búsqueda y filtros */}
      <Paper
        sx={{
          p: 2.5,
          mb: 2.5,
          borderRadius: 3,
          background: 'linear-gradient(145deg, rgba(30,35,42,0.85), rgba(22,25,29,0.9))',
          border: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(8px)',
          boxShadow: '0 8px 32px -10px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.04)'
        }}
      >
        <Grid
          container
          spacing={2}
          alignItems="flex-start"
          sx={{
            '--col-gap': '16px'
          }}
        >
          {/* Buscador principal */}
          <Grid item xs={12} sm={8} md={5} lg={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar por título, descripción o número..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="primary" />
                  </InputAdornment>
                ),
                endAdornment: searchText && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchText('')}>
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: 52,
                  borderRadius: '14px',
                  fontSize: '.9rem',
                  background: 'rgba(255,255,255,0.04)',
                  transition: 'background .3s, box-shadow .3s',
                  '&:hover': {
                    background: 'rgba(255,255,255,0.07)'
                  },
                  '&.Mui-focused': {
                    boxShadow: '0 0 0 2px rgba(59,130,246,0.35)'
                  }
                }
              }}
            />
          </Grid>
          {/* Filtro estado */}
          <Grid item xs={6} sm={4} md={2.5} lg={2}>
            <FormControl
              fullWidth
              size="medium"
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: 52,
                  borderRadius: '14px',
                  fontSize: '.85rem',
                  background: 'rgba(255,255,255,0.04)',
                  '&:hover': { background: 'rgba(255,255,255,0.07)' },
                  '&.Mui-focused': { boxShadow: '0 0 0 2px rgba(99,102,241,0.35)' }
                }
              }}
            >
              <InputLabel>Estado</InputLabel>
              <Select
                value={statusFilter}
                sx={{
                  width: '100%',
                  minWidth: 120
                }}
                label="Estado"
                onChange={(e) => setStatusFilter(e.target.value)}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      background: 'rgba(30,35,42,0.95)',
                      backdropFilter: 'blur(6px)'
                    }
                  }
                }}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="1">Pendiente</MenuItem>
                <MenuItem value="2">En Progreso</MenuItem>
                <MenuItem value="3">Hecho</MenuItem>
                <MenuItem value="4">En Espera</MenuItem>
                <MenuItem value="5">Cancelado</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          {/* Filtro prioridad */}
          <Grid item xs={6} sm={4} md={2.5} lg={2}>
            <FormControl
              fullWidth
              size="medium"
              sx={{
                width: '100%',
                minWidth: 120,
                '& .MuiOutlinedInput-root': {
                  height: 52,
                  borderRadius: '14px',
                  fontSize: '.85rem',
                  background: 'rgba(255,255,255,0.04)',
                  '&:hover': { background: 'rgba(255,255,255,0.07)' },
                  '&.Mui-focused': { boxShadow: '0 0 0 2px rgba(16,185,129,0.35)' }
                }
              }}
            >
              <InputLabel>Prioridad</InputLabel>
              <Select
                value={priorityFilter}
                label="Prioridad"
                onChange={(e) => setPriorityFilter(e.target.value)}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      background: 'rgba(30,35,42,0.95)',
                      backdropFilter: 'blur(6px)'
                    }
                  }
                }}
              >
                <MenuItem value="">Todas</MenuItem>
                <MenuItem value="1">Baja</MenuItem>
                <MenuItem value="2">Media</MenuItem>
                <MenuItem value="3">Alta</MenuItem>
                <MenuItem value="4">Crítica</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          {/* Botón limpiar */}
          <Grid item xs={12} sm={4} md={2} lg={2} sx={{ display: 'flex', alignItems: 'stretch' }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={handleClearSearch}
              disabled={!searchText && !statusFilter && !priorityFilter}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                letterSpacing: '.3px',
                position: 'relative',
                overflow: 'hidden',
                borderWidth: '2px',
                borderColor: 'rgba(148,163,184,0.4)',
                borderRadius: '14px',
                color: 'rgba(255,255,255,0.85)',
                backdropFilter: 'blur(4px)',
                transition: 'color .35s, border-color .35s',
                '&:hover': { borderColor: 'transparent', color: '#fff' },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  padding: '2px',
                  borderRadius: 'inherit',
                  background: 'linear-gradient(130deg,#10b981,#059669,#0ea5e9)',
                  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                  opacity: 0,
                  transition: 'opacity .45s ease'
                },
                '&:hover::before': { opacity: 1 },
                '&.Mui-disabled': {
                  opacity: 0.35,
                  '&:hover::before': { opacity: 0 },
                  borderColor: 'rgba(148,163,184,0.25)'
                }
              }}
            >
              Limpiar
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabla con scroll horizontal */}
      <TableContainer
        component={Paper}
        sx={{
          overflowX: 'auto',
          borderRadius: 3,
          background: 'linear-gradient(145deg,rgba(36,40,47,0.85),rgba(18,20,23,0.9))',
          border: '1px solid rgba(255,255,255,0.05)',
          backdropFilter: 'blur(6px)',
          boxShadow: '0 10px 34px -12px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.03)'
        }}
      >
        <Table stickyHeader aria-label="tabla de tickets" sx={{ minWidth: 900 }}>
          <TableHead>
            <TableRow>
              {['Ticket', 'Título', 'Descripción', 'Estado', 'Prioridad', 'Creado', 'Acciones'].map(
                (h) => (
                  <TableCell
                    key={h}
                    sx={{
                      fontWeight: 600,
                      fontSize: '.75rem',
                      letterSpacing: '.5px',
                      textTransform: 'uppercase',
                      background: 'rgba(59,130,246,0.08)',
                      backdropFilter: 'blur(4px)',
                      borderBottom: '1px solid rgba(255,255,255,0.08)',
                      color: 'rgba(255,255,255,0.8)'
                    }}
                  >
                    {h}
                  </TableCell>
                )
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedTickets.length > 0 &&
              paginatedTickets.map((ticket) => {
                const statusColorMap = {
                  1: '#64748b',
                  2: '#3b82f6',
                  3: '#10b981',
                  4: '#f59e0b',
                  5: '#ef4444'
                }
                const priorityColorMap = {
                  1: '#22c55e',
                  2: '#0ea5e9',
                  3: '#f59e0b',
                  4: '#ef4444'
                }
                return (
                  <TableRow
                    key={ticket.id}
                    hover
                    sx={{
                      transition: 'background .35s ease, transform .35s ease',
                      '&:hover': {
                        background: 'rgba(59,130,246,0.08)',
                        transform: 'translateY(-1px)'
                      }
                    }}
                  >
                    <TableCell>
                      <Chip
                        size="small"
                        label={ticket.ticket ? `#${ticket.ticket}` : '-'}
                        sx={{
                          background: 'rgba(59,130,246,0.15)',
                          color: 'rgba(255,255,255,0.85)',
                          fontWeight: 500,
                          letterSpacing: '.5px'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Tooltip title={ticket.title} arrow>
                        <Typography
                          variant="body2"
                          sx={{
                            maxWidth: 170,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 500,
                            color: 'rgba(255,255,255,0.85)'
                          }}
                        >
                          {ticket.title}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={ticket.description || 'Sin descripción'} arrow>
                        <Typography
                          variant="body2"
                          sx={{
                            maxWidth: 220,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            color: 'rgba(255,255,255,0.55)'
                          }}
                        >
                          {stripHtmlTagsAndImages(ticket.description) || 'Sin descripción'}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={getStatusText(ticket.status)}
                        sx={{
                          background: 'rgba(255,255,255,0.07)',
                          color: statusColorMap[ticket.status] || '#64748b',
                          fontWeight: 500,
                          border: '1px solid rgba(255,255,255,0.08)',
                          letterSpacing: '.5px'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      {ticket.priority ? (
                        <Chip
                          size="small"
                          label={getPriorityText(ticket.priority)}
                          sx={{
                            background: 'rgba(255,255,255,0.07)',
                            color: priorityColorMap[ticket.priority] || '#22c55e',
                            fontWeight: 500,
                            border: '1px solid rgba(255,255,255,0.08)',
                            letterSpacing: '.5px'
                          }}
                        />
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          Sin prioridad
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                        {new Date(ticket.created_at).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, ticket)}
                        sx={{
                          color: 'rgba(255,255,255,0.7)',
                          transition: 'color .3s ease',
                          '&:hover': {
                            color: '#fff'
                          }
                        }}
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                )
              })}
            {filteredTickets.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} sx={{ py: 6, border: 0 }}>
                  <Box
                    sx={{
                      maxWidth: 520,
                      mx: 'auto',
                      textAlign: 'center',
                      p: 4,
                      borderRadius: 4,
                      position: 'relative',
                      background:
                        'linear-gradient(145deg, rgba(36,40,47,0.55), rgba(18,20,23,0.75))',
                      border: '1px solid rgba(255,255,255,0.06)',
                      backdropFilter: 'blur(6px)',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        inset: 0,
                        background:
                          'radial-gradient(circle at 30% 30%, rgba(59,130,246,0.15), transparent 60%)',
                        opacity: 0.7
                      }
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        mb: 1.5,
                        fontSize: '1.05rem',
                        fontWeight: 600,
                        letterSpacing: '.6px',
                        background:
                          'linear-gradient(90deg,rgba(59,130,246,0.8),rgba(99,102,241,0.85),rgba(16,185,129,0.8))',
                        WebkitBackgroundClip: 'text',
                        color: 'transparent'
                      }}
                    >
                      {tickets.length === 0 ? 'No hay tickets creados aún' : 'Sin coincidencias'}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        maxWidth: 420,
                        mx: 'auto',
                        color: 'rgba(255,255,255,0.65)',
                        fontSize: '.85rem'
                      }}
                    >
                      {tickets.length === 0
                        ? 'Comienza creando tu primer ticket para gestionarlo aquí.'
                        : 'Ajusta los filtros o la búsqueda para ver resultados.'}
                    </Typography>
                    {anyFilterApplied && (
                      <Box sx={{ mt: 3 }}>
                        <Button
                          variant="outlined"
                          onClick={handleClearSearch}
                          sx={{
                            textTransform: 'none',
                            fontWeight: 500,
                            letterSpacing: '.3px',
                            position: 'relative',
                            overflow: 'hidden',
                            borderWidth: '2px',
                            borderColor: 'rgba(148,163,184,0.4)',
                            borderRadius: '14px',
                            color: 'rgba(255,255,255,0.85)',
                            backdropFilter: 'blur(4px)',
                            transition: 'color .35s, border-color .35s',
                            '&:hover': { borderColor: 'transparent', color: '#fff' },
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              inset: 0,
                              padding: '2px',
                              borderRadius: 'inherit',
                              background: 'linear-gradient(130deg,#10b981,#059669,#0ea5e9)',
                              WebkitMask:
                                'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                              WebkitMaskComposite: 'xor',
                              maskComposite: 'exclude',
                              opacity: 0,
                              transition: 'opacity .45s ease'
                            },
                            '&:hover::before': { opacity: 1 }
                          }}
                        >
                          Limpiar filtros
                        </Button>
                      </Box>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Paginación */}
      <TablePagination
        component="div"
        count={filteredTickets.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25, 50, 100]}
        labelRowsPerPage="Filas por página:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`
        }
      />

      {/* Menu contextual */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={handleViewDetails}>
          <VisibilityIcon sx={{ mr: 1 }} />
          Ver Detalles
        </MenuItem>
        <MenuItem onClick={handleAddToQueue}>
          <QueueIcon sx={{ mr: 1 }} />
          Agregar a Cola
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <EditIcon sx={{ mr: 1 }} />
          Editar
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <DeleteIcon sx={{ mr: 1 }} />
          Eliminar
        </MenuItem>
      </Menu>

      {/* Dialog de edición */}
      <Dialog
        open={editDialog}
        onClose={() => setEditDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: '#282C34',
            color: 'white',
            borderRadius: '12px',
            p: 0
          }
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: '#282C34',
            color: 'white',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            fontWeight: 600,
            fontSize: '1.25rem'
          }}
        >
          Editar Ticket
        </DialogTitle>
        <DialogContent
          sx={{
            backgroundColor: '#282C34'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              mt: 2
            }}
          >
            <TextField
              fullWidth
              label="Título"
              value={editForm.title}
              onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
              {...textFieldProps}
            />
            <TextField
              fullWidth
              label="Código del Ticket"
              value={editForm.ticket}
              onChange={(e) => setEditForm((prev) => ({ ...prev, ticket: e.target.value }))}
              {...textFieldProps}
            />
            <TextField
              select
              fullWidth
              label="Estado"
              value={editForm.status}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, status: parseInt(e.target.value) }))
              }
              {...textFieldProps}
            >
              <MenuItem value={1}>Pendiente</MenuItem>
              <MenuItem value={2}>En Progreso</MenuItem>
              <MenuItem value={3}>Hecho</MenuItem>
              <MenuItem value={4}>En Espera</MenuItem>
              <MenuItem value={5}>Cancelado</MenuItem>
            </TextField>
            <TextField
              select
              fullWidth
              label="Prioridad"
              value={editForm.priority}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, priority: parseInt(e.target.value) }))
              }
              {...textFieldProps}
            >
              <MenuItem value={1}>Baja</MenuItem>
              <MenuItem value={2}>Media</MenuItem>
              <MenuItem value={3}>Alta</MenuItem>
              <MenuItem value={4}>Urgente</MenuItem>
            </TextField>
            <TextField
              select
              fullWidth
              label="Categoría"
              value={editForm.category}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, category: parseInt(e.target.value) }))
              }
              {...textFieldProps}
            >
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </TextField>
            <FormControlLabel
              control={
                <Switch
                  checked={editForm.is_meeting === 1}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      is_meeting: e.target.checked ? 1 : 0
                    }))
                  }
                />
              }
              label="Es reunión"
            />
            <Box sx={{ mt: 1 }}>
              <RichTextEditor
                label="Descripción"
                value={editForm.description}
                onChange={(value) => setEditForm((prev) => ({ ...prev, description: value }))}
                placeholder="Describe el ticket..."
                minHeight={140}
                maxHeight={260}
                debounceMs={160}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions
          sx={{
            backgroundColor: '#282C34',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            p: 2,
            gap: 1
          }}
        >
          <Button
            onClick={() => setEditDialog(false)}
            sx={{
              color: 'rgba(255,255,255,0.7)',
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.1)'
              }
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSaveEdit}
            variant="contained"
            className='bg-gradient-to-r from-blue-600 via-blue-700 to-emerald-600 hover:from-blue-500 hover:via-blue-600 hover:to-emerald-500'

          >
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default AllTickets

AllTickets.propTypes = {
  tickets: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      ticket: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      title: PropTypes.string.isRequired,
      description: PropTypes.string,
      status: PropTypes.number.isRequired,
      priority: PropTypes.number,
      created_at: PropTypes.string
    })
  ).isRequired,
  onRefresh: PropTypes.func.isRequired,
  onAddToQueue: PropTypes.func.isRequired
}
