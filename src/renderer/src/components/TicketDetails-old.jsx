import React, { useState, useEffect, useContext } from 'react'
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  List,
  ListItem,
  ListItemText,
  Divider,
  Paper,
  IconButton,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Add as AddIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Edit as EditIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                Categoría de Progreso Final
              </InputLabel>
              <Select
                value={finalProgressCategory}
                onChange={(e) => setFinalProgressCategory(e.target.value)}
                label="Categoría de Progreso Final"
                sx={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(59, 130, 246, 0.3)'
                  },
                  '& .MuiSvgIcon-root': {
                    color: 'rgba(255, 255, 255, 0.7)'
                  }
                }}
              >
                {progressCategories.map((category) => (
                  <MenuItem key={category.value} value={category.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          backgroundColor: category.color
                        }}
                      />
                      {category.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Descripción del progreso final"
              multiline
              rows={3}
              value={finalProgressDescription}
              onChange={(e) => setFinalProgressDescription(e.target.value)}

const TicketDetails = ({ ticket, onBack, onTicketUpdate }) => {
  const { isPanelMode } = useContext(AppContext)
  const [ticketProgress, setTicketProgress] = useState([])
  const [progressDialogOpen, setProgressDialogOpen] = useState(false)
  const [finalProgressDialogOpen, setFinalProgressDialogOpen] = useState(false)
  const [newProgressDescription, setNewProgressDescription] = useState('')
  const [newProgressHours, setNewProgressHours] = useState('')
  const [newProgressCategory, setNewProgressCategory] = useState('DEV')
  const [finalProgressDescription, setFinalProgressDescription] = useState('')
  const [finalProgressHours, setFinalProgressHours] = useState('')
  const [finalProgressCategory, setFinalProgressCategory] = useState('FIX')
  const [loading, setLoading] = useState(true)
  const [currentTicket, setCurrentTicket] = useState(ticket)
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)

  // Categorías de progreso
  const progressCategories = [
    { value: 'DEV', label: 'Desarrollo', color: '#3b82f6' },
    { value: 'FIX', label: 'Corrección', color: '#ef4444' },
    { value: 'TEST', label: 'Pruebas', color: '#f59e0b' },
    { value: 'DOC', label: 'Documentación', color: '#10b981' },
    { value: 'REV', label: 'Revisión', color: '#8b5cf6' },
    { value: 'MEET', label: 'Reunión', color: '#06b6d4' }
  ]

  useEffect(() => {
    if (ticket) {
      setCurrentTicket(ticket)
      loadTicketProgress()
    }
  }, [ticket])

  const loadTicketProgress = async () => {
    try {
      setLoading(true)
      const response = await window.api.getTicketProgress(ticket.id)
      setTicketProgress(response || [])
    } catch (error) {
      console.error('Error loading ticket progress:', error)
      setTicketProgress([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddProgress = async () => {
    if (!newProgressDescription.trim() || !newProgressHours) {
      return
    }

    try {
      await window.api.addTicketProgress({
        ticket_id: ticket.id,
        progress_description: newProgressDescription,
        hours_worked: parseFloat(newProgressHours),
        category: newProgressCategory,
        percentage_completed: Math.min(ticket.status === 2 ? 100 : 75, 100)
      })

      setNewProgressDescription('')
      setNewProgressHours('')
      setNewProgressCategory('DEV')
      setProgressDialogOpen(false)
      loadTicketProgress()
    } catch (error) {
      console.error('Error adding progress:', error)
    }
  }

  const handleAddFinalProgress = async () => {
    if (!finalProgressDescription.trim() || !finalProgressHours) {
      return
    }

    try {
      // Agregar progreso final
      await window.api.addTicketProgress({
        ticket_id: ticket.id,
        progress_description: finalProgressDescription,
        hours_worked: parseFloat(finalProgressHours),
        category: finalProgressCategory,
        percentage_completed: 100
      })

      // Actualizar el ticket a completado
      await window.api.updateTicketById(ticket.id, { status: 2 })

      setFinalProgressDescription('')
      setFinalProgressHours('')
      setFinalProgressCategory('FIX')
      setFinalProgressDialogOpen(false)
      loadTicketProgress()

      // Actualizar el ticket local
      setCurrentTicket({ ...currentTicket, status: 2 })

      // Notificar al componente padre sobre el cambio
      if (onTicketUpdate) {
        onTicketUpdate()
      }
    } catch (error) {
      console.error('Error adding final progress:', error)
    }
  }

  const handleStatusChange = async (newStatus) => {
    try {
      await window.api.updateTicketById(ticket.id, { status: newStatus })
      setCurrentTicket({ ...currentTicket, status: newStatus })
      setStatusDialogOpen(false)
      
      if (onTicketUpdate) {
        onTicketUpdate()
      }
    } catch (error) {
      console.error('Error updating ticket status:', error)
    }
  }

  const getTotalHours = () => {
    return ticketProgress.reduce((total, progress) => total + (progress.hours_worked || 0), 0)
  }

  const getCategoryColor = (category) => {
    const cat = progressCategories.find(c => c.value === category)
    return cat ? cat.color : '#6b7280'
  }

  const getCategoryLabel = (category) => {
    const cat = progressCategories.find(c => c.value === category)
    return cat ? cat.label : category
  }

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 3:
        return <ErrorIcon sx={{ color: '#ef4444', fontSize: 20 }} />
      case 2:
        return <WarningIcon sx={{ color: '#f59e0b', fontSize: 20 }} />
      case 1:
        return <InfoIcon sx={{ color: '#10b981', fontSize: 20 }} />
      default:
        return <InfoIcon sx={{ color: '#6b7280', fontSize: 20 }} />
    }
  }

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 3:
        return 'Alta'
      case 2:
        return 'Media'
      case 1:
        return 'Baja'
      default:
        return 'Sin prioridad'
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 0:
        return 'Abierto'
      case 1:
        return 'En progreso'
      case 2:
        return 'Resuelto'
      default:
        return 'Desconocido'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 0:
        return 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
      case 1:
        return 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
      case 2:
        return 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
      default:
        return 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)'
    }
  }

  if (!ticket) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          color: 'rgba(255, 255, 255, 0.7)'
        }}
      >
        <Typography>No se encontró el ticket</Typography>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: isPanelMode 
          ? 'transparent'
          : 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
        p: isPanelMode ? 2 : 3,
        overflow: 'hidden'
      }}
    >
      {/* Header con botón de regreso */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          mb: 3,
          flexShrink: 0
        }}
      >
        <Tooltip title="Volver" arrow>
          <IconButton
            onClick={onBack}
            sx={{
              mr: 2,
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.8) 0%, rgba(99, 102, 241, 0.8) 100%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
                transform: 'scale(1.1)'
              },
              transition: 'all 0.2s ease'
            }}
          >
            <ArrowBackIcon />
          </IconButton>
        </Tooltip>
        <Typography
          variant={isPanelMode ? "h6" : "h4"}
          sx={{
            color: 'rgba(255, 255, 255, 0.95)',
            fontWeight: 600
          }}
        >
          Detalles del Ticket #{ticket.id}
        </Typography>
      </Box>

      {/* Contenido principal con scroll */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          minHeight: 0,
          '&::-webkit-scrollbar': {
            width: '8px'
          },
          '&::-webkit-scrollbar-track': {
            background: 'rgba(30, 41, 59, 0.3)',
            borderRadius: '4px'
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.6) 0%, rgba(99, 102, 241, 0.6) 100%)',
            borderRadius: '4px',
            '&:hover': {
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.8) 0%, rgba(99, 102, 241, 0.8) 100%)'
            }
          }
        }}
      >
        <Stack spacing={3}>
          {/* Información básica del ticket */}
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.8) 100%)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '12px'
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography
                variant={isPanelMode ? "h6" : "h5"}
                sx={{
                  color: 'rgba(255, 255, 255, 0.95)',
                  mb: 2,
                  fontWeight: 600
                }}
              >
                {ticket.title}
              </Typography>

              <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
                <Chip
                  icon={getPriorityIcon(ticket.priority)}
                  label={`Prioridad: ${getPriorityLabel(ticket.priority)}`}
                  sx={{
                    background: 'rgba(59, 130, 246, 0.2)',
                    color: 'rgba(255, 255, 255, 0.9)',
                    border: '1px solid rgba(59, 130, 246, 0.3)'
                  }}
                />
                <Chip
                  label={getStatusLabel(ticket.status)}
                  sx={{
                    background: getStatusColor(ticket.status),
                    color: 'white'
                  }}
                />
              </Box>

              {/* Acordeón para la descripción */}
              <Accordion
                sx={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  borderRadius: '8px !important',
                  '&:before': {
                    display: 'none'
                  }
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: 'rgba(255, 255, 255, 0.7)' }} />}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.9)',
                    '& .MuiAccordionSummary-content': {
                      margin: '12px 0'
                    }
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 600,
                      fontSize: isPanelMode ? '0.9rem' : '1rem'
                    }}
                  >
                    Descripción del Ticket
                  </Typography>
                </AccordionSummary>
                <AccordionDetails
                  sx={{
                    maxHeight: isPanelMode ? '200px' : '300px',
                    overflowY: 'auto',
                    '&::-webkit-scrollbar': {
                      width: '4px'
                    },
                    '&::-webkit-scrollbar-track': {
                      background: 'rgba(30, 41, 59, 0.3)',
                      borderRadius: '2px'
                    },
                    '&::-webkit-scrollbar-thumb': {
                      background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.6) 0%, rgba(99, 102, 241, 0.6) 100%)',
                      borderRadius: '2px',
                      '&:hover': {
                        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.8) 0%, rgba(99, 102, 241, 0.8) 100%)'
                      }
                    }
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.8)',
                      lineHeight: 1.6,
                      fontSize: isPanelMode ? '0.875rem' : '1rem',
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    {ticket.description}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            </CardContent>
          </Card>

          {/* Información de Estado y Horas */}
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.8) 100%)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '12px'
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant={isPanelMode ? "subtitle1" : "h6"} sx={{ color: '#ffffff' }}>
                    Estado:
                  </Typography>
                  <Chip
                    label={currentTicket?.status === 0 ? 'Abierto' : currentTicket?.status === 1 ? 'En Progreso' : 'Resuelto'}
                    color={currentTicket?.status === 0 ? 'default' : currentTicket?.status === 1 ? 'warning' : 'success'}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => setStatusDialogOpen(true)}
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant={isPanelMode ? "subtitle1" : "h6"} sx={{ color: '#ffffff' }}>
                    Total Horas:
                  </Typography>
                  <Chip
                    label={`${getTotalHours()}h`}
                    sx={{
                      backgroundColor: 'rgba(59, 130, 246, 0.2)',
                      color: '#60a5fa',
                      fontWeight: 'bold',
                      fontSize: '0.9rem'
                    }}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>

          {/* Historial de progresos */}
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.8) 100%)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '12px'
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography
                  variant={isPanelMode ? "subtitle1" : "h6"}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.95)',
                    fontWeight: 600
                  }}
                >
                  Historial de Progresos
                </Typography>
                <Box display="flex" gap={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => setProgressDialogOpen(true)}
                    sx={{
                      borderColor: 'rgba(59, 130, 246, 0.5)',
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontSize: isPanelMode ? '0.75rem' : '0.875rem',
                      '&:hover': {
                        borderColor: 'rgba(59, 130, 246, 0.8)',
                        background: 'rgba(59, 130, 246, 0.1)'
                      }
                    }}
                    disabled={currentTicket?.status === 2}
                  >
                    Agregar Progreso
                  </Button>
                  {currentTicket?.status !== 2 && (
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<CheckCircleIcon />}
                      onClick={() => setFinalProgressDialogOpen(true)}
                      sx={{
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        fontSize: isPanelMode ? '0.75rem' : '0.875rem',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #059669 0%, #047857 100%)'
                        }
                      }}
                    >
                      Completar
                    </Button>
                  )}
                </Box>
              </Box>

              {loading ? (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '150px'
                  }}
                >
                  <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Cargando...
                  </Typography>
                </Box>
              ) : (
                <TableContainer
                  component={Paper}
                  sx={{
                    background: 'linear-gradient(135deg, rgba(31, 41, 55, 0.8) 0%, rgba(17, 24, 39, 0.9) 100%)',
                    border: '1px solid rgba(75, 85, 99, 0.3)',
                    borderRadius: '8px',
                    maxHeight: isPanelMode ? '300px' : '400px',
                    '&::-webkit-scrollbar': {
                      width: '6px'
                    },
                    '&::-webkit-scrollbar-track': {
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '3px'
                    },
                    '&::-webkit-scrollbar-thumb': {
                      background: 'rgba(59, 130, 246, 0.5)',
                      borderRadius: '3px',
                      '&:hover': {
                        background: 'rgba(59, 130, 246, 0.7)'
                      }
                    }
                  }}
                >
                  <Table stickyHeader size={isPanelMode ? 'small' : 'medium'}>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ background: 'rgba(31, 41, 55, 0.95)', color: '#ffffff', fontWeight: 600, borderBottom: '1px solid rgba(75, 85, 99, 0.3)' }}>
                          Fecha
                        </TableCell>
                        <TableCell sx={{ background: 'rgba(31, 41, 55, 0.95)', color: '#ffffff', fontWeight: 600, borderBottom: '1px solid rgba(75, 85, 99, 0.3)' }}>
                          Categoría
                        </TableCell>
                        <TableCell sx={{ background: 'rgba(31, 41, 55, 0.95)', color: '#ffffff', fontWeight: 600, borderBottom: '1px solid rgba(75, 85, 99, 0.3)' }}>
                          Descripción
                        </TableCell>
                        <TableCell sx={{ background: 'rgba(31, 41, 55, 0.95)', color: '#ffffff', fontWeight: 600, borderBottom: '1px solid rgba(75, 85, 99, 0.3)', textAlign: 'center' }}>
                          Horas
                        </TableCell>
                        <TableCell sx={{ background: 'rgba(31, 41, 55, 0.95)', color: '#ffffff', fontWeight: 600, borderBottom: '1px solid rgba(75, 85, 99, 0.3)', textAlign: 'center' }}>
                          Progreso
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {ticketProgress.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: '#9ca3af', borderBottom: 'none' }}>
                            No hay progreso registrado
                          </TableCell>
                        </TableRow>
                      ) : (
                        ticketProgress.map((progress, index) => (
                          <TableRow key={index} sx={{ '&:hover': { backgroundColor: 'rgba(75, 85, 99, 0.1)' } }}>
                            <TableCell sx={{ color: '#ffffff', borderBottom: '1px solid rgba(75, 85, 99, 0.2)' }}>
                              <Typography variant="body2" sx={{ fontSize: isPanelMode ? '0.75rem' : '0.875rem' }}>
                                {new Date(progress.progress_date).toLocaleDateString('es-ES', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid rgba(75, 85, 99, 0.2)' }}>
                              <Chip
                                label={getCategoryLabel(progress.category || 'DEV')}
                                size="small"
                                sx={{
                                  backgroundColor: `${getCategoryColor(progress.category || 'DEV')}20`,
                                  color: getCategoryColor(progress.category || 'DEV'),
                                  fontSize: isPanelMode ? '0.7rem' : '0.75rem',
                                  fontWeight: 500
                                }}
                              />
                            </TableCell>
                            <TableCell sx={{ color: '#ffffff', borderBottom: '1px solid rgba(75, 85, 99, 0.2)' }}>
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  fontSize: isPanelMode ? '0.75rem' : '0.875rem',
                                  maxWidth: isPanelMode ? '120px' : '200px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap'
                                }}
                                title={progress.progress_description}
                              >
                                {progress.progress_description}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ color: '#ffffff', borderBottom: '1px solid rgba(75, 85, 99, 0.2)', textAlign: 'center' }}>
                              <Chip
                                label={`${progress.hours_worked}h`}
                                size="small"
                                sx={{
                                  backgroundColor: 'rgba(59, 130, 246, 0.2)',
                                  color: '#60a5fa',
                                  fontSize: isPanelMode ? '0.7rem' : '0.75rem'
                                }}
                              />
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid rgba(75, 85, 99, 0.2)', textAlign: 'center' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                <Typography 
                                  variant="caption" 
                                  sx={{ 
                                    color: '#9ca3af',
                                    fontSize: isPanelMode ? '0.7rem' : '0.75rem'
                                  }}
                                >
                                  {progress.percentage_completed}%
                                </Typography>
                                <Box sx={{ width: isPanelMode ? '40px' : '60px' }}>
                                  <LinearProgress
                                    variant="determinate"
                                    value={progress.percentage_completed}
                                    sx={{
                                      height: 4,
                                      borderRadius: 2,
                                      backgroundColor: 'rgba(75, 85, 99, 0.3)',
                                      '& .MuiLinearProgress-bar': {
                                        backgroundColor: progress.percentage_completed === 100 ? '#22c55e' : '#3b82f6'
                                      }
                                    }}
                                  />
                                </Box>
                              </Box>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Stack>
      </Box>

      {/* Modal para agregar progreso */}
      <Dialog
        open={progressDialogOpen}
        onClose={() => setProgressDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            borderRadius: '12px'
          }
        }}
      >
        <DialogTitle
          sx={{
            color: 'rgba(255, 255, 255, 0.95)',
            fontWeight: 600
          }}
        >
          Agregar Progreso - Ticket #{ticket.id}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                Categoría de Progreso
              </InputLabel>
              <Select
                value={newProgressCategory}
                onChange={(e) => setNewProgressCategory(e.target.value)}
                label="Categoría de Progreso"
                sx={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(59, 130, 246, 0.3)'
                  },
                  '& .MuiSvgIcon-root': {
                    color: 'rgba(255, 255, 255, 0.7)'
                  }
                }}
              >
                {progressCategories.map((category) => (
                  <MenuItem key={category.value} value={category.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          backgroundColor: category.color
                        }}
                      />
                      {category.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Descripción del progreso"
              multiline
              rows={3}
              value={newProgressDescription}
              onChange={(e) => setNewProgressDescription(e.target.value)}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(30, 41, 59, 0.5)',
                  '& fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.3)'
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.5)'
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.8)'
                  }
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.7)'
                },
                '& .MuiOutlinedInput-input': {
                  color: 'rgba(255, 255, 255, 0.9)'
                }
              }}
            />
            <TextField
              fullWidth
              label="Horas trabajadas"
              type="number"
              inputProps={{ step: '0.5', min: '0.1' }}
              value={newProgressHours}
              onChange={(e) => setNewProgressHours(e.target.value)}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(30, 41, 59, 0.5)',
                  '& fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.3)'
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.5)'
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.8)'
                  }
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.7)'
                },
                '& .MuiOutlinedInput-input': {
                  color: 'rgba(255, 255, 255, 0.9)'
                }
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setProgressDialogOpen(false)
              setNewProgressDescription('')
              setNewProgressHours('')
            }}
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.1)'
              }
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleAddProgress}
            variant="contained"
            disabled={!newProgressDescription.trim() || !newProgressHours}
            sx={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)'
              }
            }}
          >
            Agregar Progreso
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal para progreso final */}
      <Dialog
        open={finalProgressDialogOpen}
        onClose={() => setFinalProgressDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: '12px'
          }
        }}
      >
        <DialogTitle
          sx={{
            color: 'rgba(255, 255, 255, 0.95)',
            fontWeight: 600
          }}
        >
          Marcar como Completado - Ticket #{ticket.id}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Descripción final del trabajo realizado"
              multiline
              rows={4}
              value={finalProgressDescription}
              onChange={(e) => setFinalProgressDescription(e.target.value)}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(30, 41, 59, 0.5)',
                  '& fieldset': {
                    borderColor: 'rgba(16, 185, 129, 0.3)'
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(16, 185, 129, 0.5)'
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'rgba(16, 185, 129, 0.8)'
                  }
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.7)'
                },
                '& .MuiOutlinedInput-input': {
                  color: 'rgba(255, 255, 255, 0.9)'
                }
              }}
            />
            <TextField
              fullWidth
              label="Horas trabajadas en esta sesión final"
              type="number"
              inputProps={{ step: '0.5', min: '0.1' }}
              value={finalProgressHours}
              onChange={(e) => setFinalProgressHours(e.target.value)}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(30, 41, 59, 0.5)',
                  '& fieldset': {
                    borderColor: 'rgba(16, 185, 129, 0.3)'
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(16, 185, 129, 0.5)'
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'rgba(16, 185, 129, 0.8)'
                  }
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.7)'
                },
                '& .MuiOutlinedInput-input': {
                  color: 'rgba(255, 255, 255, 0.9)'
                }
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setFinalProgressDialogOpen(false)
              setFinalProgressDescription('')
              setFinalProgressHours('')
            }}
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.1)'
              }
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleAddFinalProgress}
            variant="contained"
            disabled={!finalProgressDescription.trim() || !finalProgressHours}
            sx={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)'
              }
            }}
          >
            Marcar Completado
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default TicketDetails
