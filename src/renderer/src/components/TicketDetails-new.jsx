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
  InputLabel,
  LinearProgress,
  CircularProgress
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-material'
import { AppContext } from '../context/AppContext'

const TicketDetails = ({ ticket, onBack, onTicketUpdate }) => {
  const { isPanelMode } = useContext(AppContext)
  const [ticketProgress, setTicketProgress] = useState([])
  const [progressDialogOpen, setProgressDialogOpen] = useState(false)
  const [finalProgressDialogOpen, setFinalProgressDialogOpen] = useState(false)
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  // Estados para agregar progreso
  const [newProgressDescription, setNewProgressDescription] = useState('')
  const [newProgressHours, setNewProgressHours] = useState('')
  const [newProgressCategory, setNewProgressCategory] = useState('DEV')

  // Estados para progreso final
  const [finalProgressDescription, setFinalProgressDescription] = useState('')
  const [finalProgressHours, setFinalProgressHours] = useState('')
  const [finalProgressCategory, setFinalProgressCategory] = useState('FIX')

  // Estado actual del ticket
  const [currentTicket, setCurrentTicket] = useState(ticket)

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
    const cat = progressCategories.find((c) => c.value === category)
    return cat ? cat.color : '#6b7280'
  }

  const getCategoryLabel = (category) => {
    const cat = progressCategories.find((c) => c.value === category)
    return cat ? cat.label : category
  }

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 3:
        return <ErrorIcon sx={{ fontSize: 16, color: '#ef4444' }} />
      case 2:
        return <WarningIcon sx={{ fontSize: 16, color: '#f59e0b' }} />
      case 1:
        return <InfoIcon sx={{ fontSize: 16, color: '#3b82f6' }} />
      default:
        return <InfoIcon sx={{ fontSize: 16, color: '#6b7280' }} />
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
        return 'Sin definir'
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 0:
        return 'Abierto'
      case 1:
        return 'En Progreso'
      case 2:
        return 'Resuelto'
      default:
        return 'Sin definir'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 0:
        return 'rgba(107, 114, 128, 0.8)'
      case 1:
        return 'rgba(245, 158, 11, 0.8)'
      case 2:
        return 'rgba(34, 197, 94, 0.8)'
      default:
        return 'rgba(107, 114, 128, 0.8)'
    }
  }

  const containerStyle = {
    height: isPanelMode ? 'calc(100% - 200px)' : 'calc(100% - 155px)',
    overflowY: 'auto',
    background: isPanelMode
      ? 'linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(31, 41, 55, 0.95) 100%)'
      : 'linear-gradient(135deg, rgba(17, 24, 39, 0.8) 0%, rgba(31, 41, 55, 0.9) 100%)',
    backdropFilter: 'blur(10px)',
    position: 'relative',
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
  }

  return (
    <Box sx={containerStyle}>
      {/* Header con botón de regreso */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: isPanelMode
            ? 'linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(31, 41, 55, 0.95) 100%)'
            : 'linear-gradient(135deg, rgba(17, 24, 39, 0.9) 0%, rgba(31, 41, 55, 0.9) 100%)',
          backdropFilter: 'blur(10px)',
          p: 2,
          borderBottom: '1px solid rgba(59, 130, 246, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}
      >
        <Tooltip title="Volver a la lista">
          <IconButton
            onClick={onBack}
            sx={{
              color: 'rgba(255, 255, 255, 0.9)',
              background:
                'linear-gradient(135deg, rgba(59, 130, 246, 0.6) 0%, rgba(99, 102, 241, 0.6) 100%)',
              '&:hover': {
                background:
                  'linear-gradient(135deg, rgba(59, 130, 246, 0.8) 0%, rgba(99, 102, 241, 0.8) 100%)'
              }
            }}
            size={isPanelMode ? 'small' : 'medium'}
          >
            <ArrowBackIcon />
          </IconButton>
        </Tooltip>
        <Typography
          variant={isPanelMode ? 'h6' : 'h4'}
          sx={{
            color: 'rgba(255, 255, 255, 0.95)',
            fontWeight: 700,
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
          }}
        >
          Detalles del Ticket #{ticket.id}
        </Typography>
      </Box>

      <Box sx={{ p: 3 }}>
        <Stack spacing={3}>
          {/* Información básica del ticket */}
          <Card
            sx={{
              background:
                'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.8) 100%)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '12px'
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography
                variant={isPanelMode ? 'h6' : 'h5'}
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
                  label={getStatusLabel(currentTicket?.status)}
                  sx={{
                    background: getStatusColor(currentTicket?.status),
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
                      background:
                        'linear-gradient(135deg, rgba(59, 130, 246, 0.6) 0%, rgba(99, 102, 241, 0.6) 100%)',
                      borderRadius: '2px',
                      '&:hover': {
                        background:
                          'linear-gradient(135deg, rgba(59, 130, 246, 0.8) 0%, rgba(99, 102, 241, 0.8) 100%)'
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
              background:
                'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.8) 100%)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '12px'
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant={isPanelMode ? 'subtitle1' : 'h6'} sx={{ color: '#ffffff' }}>
                    Estado:
                  </Typography>
                  <Chip
                    label={
                      currentTicket?.status === 0
                        ? 'Abierto'
                        : currentTicket?.status === 1
                          ? 'En Progreso'
                          : 'Resuelto'
                    }
                    color={
                      currentTicket?.status === 0
                        ? 'default'
                        : currentTicket?.status === 1
                          ? 'warning'
                          : 'success'
                    }
                    sx={{ cursor: 'pointer' }}
                    onClick={() => setStatusDialogOpen(true)}
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant={isPanelMode ? 'subtitle1' : 'h6'} sx={{ color: '#ffffff' }}>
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
              background:
                'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.8) 100%)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '12px'
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography
                  variant={isPanelMode ? 'subtitle1' : 'h6'}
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
                  <CircularProgress />
                </Box>
              ) : (
                <TableContainer
                  component={Paper}
                  sx={{
                    background:
                      'linear-gradient(135deg, rgba(31, 41, 55, 0.8) 0%, rgba(17, 24, 39, 0.9) 100%)',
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
                        <TableCell
                          sx={{
                            background: 'rgba(31, 41, 55, 0.95)',
                            color: '#ffffff',
                            fontWeight: 600,
                            borderBottom: '1px solid rgba(75, 85, 99, 0.3)'
                          }}
                        >
                          Fecha
                        </TableCell>
                        <TableCell
                          sx={{
                            background: 'rgba(31, 41, 55, 0.95)',
                            color: '#ffffff',
                            fontWeight: 600,
                            borderBottom: '1px solid rgba(75, 85, 99, 0.3)'
                          }}
                        >
                          Categoría
                        </TableCell>
                        <TableCell
                          sx={{
                            background: 'rgba(31, 41, 55, 0.95)',
                            color: '#ffffff',
                            fontWeight: 600,
                            borderBottom: '1px solid rgba(75, 85, 99, 0.3)'
                          }}
                        >
                          Descripción
                        </TableCell>
                        <TableCell
                          sx={{
                            background: 'rgba(31, 41, 55, 0.95)',
                            color: '#ffffff',
                            fontWeight: 600,
                            borderBottom: '1px solid rgba(75, 85, 99, 0.3)',
                            textAlign: 'center'
                          }}
                        >
                          Horas
                        </TableCell>
                        <TableCell
                          sx={{
                            background: 'rgba(31, 41, 55, 0.95)',
                            color: '#ffffff',
                            fontWeight: 600,
                            borderBottom: '1px solid rgba(75, 85, 99, 0.3)',
                            textAlign: 'center'
                          }}
                        >
                          Progreso
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {ticketProgress.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            sx={{
                              textAlign: 'center',
                              py: 4,
                              color: '#9ca3af',
                              borderBottom: 'none'
                            }}
                          >
                            No hay progreso registrado
                          </TableCell>
                        </TableRow>
                      ) : (
                        ticketProgress.map((progress, index) => (
                          <TableRow
                            key={index}
                            sx={{ '&:hover': { backgroundColor: 'rgba(75, 85, 99, 0.1)' } }}
                          >
                            <TableCell
                              sx={{
                                color: '#ffffff',
                                borderBottom: '1px solid rgba(75, 85, 99, 0.2)'
                              }}
                            >
                              <Typography
                                variant="body2"
                                sx={{ fontSize: isPanelMode ? '0.75rem' : '0.875rem' }}
                              >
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
                            <TableCell
                              sx={{
                                color: '#ffffff',
                                borderBottom: '1px solid rgba(75, 85, 99, 0.2)'
                              }}
                            >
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
                            <TableCell
                              sx={{
                                color: '#ffffff',
                                borderBottom: '1px solid rgba(75, 85, 99, 0.2)',
                                textAlign: 'center'
                              }}
                            >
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
                            <TableCell
                              sx={{
                                borderBottom: '1px solid rgba(75, 85, 99, 0.2)',
                                textAlign: 'center'
                              }}
                            >
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 1
                                }}
                              >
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
                                        backgroundColor:
                                          progress.percentage_completed === 100
                                            ? '#22c55e'
                                            : '#3b82f6'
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
            background:
              'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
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
                  color: 'rgba(255, 255, 255, 0.9)',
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
                }
              }}
            />
            <TextField
              fullWidth
              label="Horas trabajadas"
              type="number"
              value={newProgressHours}
              onChange={(e) => setNewProgressHours(e.target.value)}
              variant="outlined"
              inputProps={{ min: 0, step: 0.5 }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: 'rgba(255, 255, 255, 0.9)',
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
                }
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            onClick={() => setProgressDialogOpen(false)}
            sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleAddProgress}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%)'
              }
            }}
            disabled={!newProgressDescription.trim() || !newProgressHours}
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
            background:
              'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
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
          Marcar como Completado - Ticket #{ticket.id}
        </DialogTitle>
        <DialogContent>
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
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: 'rgba(255, 255, 255, 0.9)',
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
                }
              }}
            />
            <TextField
              fullWidth
              label="Horas trabajadas"
              type="number"
              value={finalProgressHours}
              onChange={(e) => setFinalProgressHours(e.target.value)}
              variant="outlined"
              inputProps={{ min: 0, step: 0.5 }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: 'rgba(255, 255, 255, 0.9)',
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
                }
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            onClick={() => setFinalProgressDialogOpen(false)}
            sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleAddFinalProgress}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)'
              }
            }}
            disabled={!finalProgressDescription.trim() || !finalProgressHours}
          >
            Completar Ticket
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal para cambiar estado */}
      <Dialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background:
              'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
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
          Cambiar Estado - Ticket #{ticket.id}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <Typography sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 2 }}>
              Estado actual: {getStatusLabel(currentTicket?.status)}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant={currentTicket?.status === 0 ? 'contained' : 'outlined'}
                onClick={() => handleStatusChange(0)}
                sx={{
                  justifyContent: 'flex-start',
                  color: 'rgba(255, 255, 255, 0.9)',
                  borderColor: 'rgba(107, 114, 128, 0.5)',
                  backgroundColor:
                    currentTicket?.status === 0 ? 'rgba(107, 114, 128, 0.8)' : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(107, 114, 128, 0.3)'
                  }
                }}
              >
                Abierto
              </Button>
              <Button
                variant={currentTicket?.status === 1 ? 'contained' : 'outlined'}
                onClick={() => handleStatusChange(1)}
                sx={{
                  justifyContent: 'flex-start',
                  color: 'rgba(255, 255, 255, 0.9)',
                  borderColor: 'rgba(245, 158, 11, 0.5)',
                  backgroundColor:
                    currentTicket?.status === 1 ? 'rgba(245, 158, 11, 0.8)' : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(245, 158, 11, 0.3)'
                  }
                }}
              >
                En Progreso
              </Button>
              <Button
                variant={currentTicket?.status === 2 ? 'contained' : 'outlined'}
                onClick={() => handleStatusChange(2)}
                sx={{
                  justifyContent: 'flex-start',
                  color: 'rgba(255, 255, 255, 0.9)',
                  borderColor: 'rgba(34, 197, 94, 0.5)',
                  backgroundColor:
                    currentTicket?.status === 2 ? 'rgba(34, 197, 94, 0.8)' : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(34, 197, 94, 0.3)'
                  }
                }}
              >
                Resuelto
              </Button>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            onClick={() => setStatusDialogOpen(false)}
            sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
          >
            Cancelar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default TicketDetails
