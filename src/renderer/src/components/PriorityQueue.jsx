import React, { useState, useCallback, useEffect, useContext, useMemo } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import {
  Typography,
  Box,
  Card,
  CardContent,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Tooltip,
  TextField,
  List,
  ListItem,
  ListItemText,
  Divider,
  Stack,
  Paper
} from '@mui/material'
import PropTypes from 'prop-types'
import {
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Add as AddIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material'
import { Bug, Code2Icon, FlaskConical, Waypoints, MoreHorizontal } from 'lucide-react'
import { AppContext } from '../context/AppContext'

const PriorityItem = ({
  ticket,
  onDelete,
  onViewTicket,
  onUpdate,
  isDragging,
  dragHandleProps
}) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [progressDialogOpen, setProgressDialogOpen] = useState(false)
  const [finalProgressDialogOpen, setFinalProgressDialogOpen] = useState(false)
  const [ticketProgress, setTicketProgress] = useState([])
  const [newProgressDescription, setNewProgressDescription] = useState('')
  const [newProgressHours, setNewProgressHours] = useState('')
  const [finalProgressDescription, setFinalProgressDescription] = useState('')
  const [finalProgressHours, setFinalProgressHours] = useState('')

  // Sanitizar y preparar texto plano + preview truncado (50 caracteres)
  const { previewText, truncated, fullPlainText } = useMemo(() => {
    if (!ticket?.description) {
      return { previewText: '', truncated: false, fullPlainText: '' }
    }
    let html = ticket.description
    // Eliminar imágenes completamente
    html = html.replace(/<img[^>]*>/gi, '')
    // Eliminar atributos on* (defensa básica)
    html = html.replace(/ on\w+="[^"]*"/gi, '').replace(/ on\w+='[^']*'/gi, '')
    const temp = document.createElement('div')
    temp.innerHTML = html
    let plain = (temp.textContent || temp.innerText || '').replace(/\s+/g, ' ').trim()
    const LIMIT = 50
    if (plain.length > LIMIT) {
      return {
        previewText: plain.slice(0, LIMIT - 1).trimEnd() + '…',
        truncated: true,
        fullPlainText: plain
      }
    }
    return { previewText: plain, truncated: false, fullPlainText: plain }
  }, [ticket?.description])

  // Cargar progresos del ticket
  const loadTicketProgress = async () => {
    try {
      const response = await window.api.getTicketProgress(ticket.id)
      setTicketProgress(response || [])
    } catch (error) {
      console.error('Error loading ticket progress:', error)
      setTicketProgress([])
    }
  }

  const handleDetailsClick = () => {
    if (onViewTicket) {
      onViewTicket(ticket)
    } else {
      loadTicketProgress()
      setDetailsDialogOpen(true)
    }
  }

  const handleDescriptionDoubleClick = () => {
    if (onViewTicket) {
      onViewTicket(ticket)
    } else {
      loadTicketProgress()
      setDetailsDialogOpen(true)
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
        percentage_completed: Math.min(ticket.status === 2 ? 100 : 75, 100)
      })

      setNewProgressDescription('')
      setNewProgressHours('')
      setProgressDialogOpen(false)
      loadTicketProgress()

      // Notificar al componente padre para actualizar la lista de tickets
      if (onUpdate) {
        onUpdate()
      }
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
        percentage_completed: 100
      })

      // Actualizar el ticket a completado
      await window.api.updateTicketById(ticket.id, { status: 2 })

      setFinalProgressDescription('')
      setFinalProgressHours('')
      setFinalProgressDialogOpen(false)
      loadTicketProgress()

      // Notificar al componente padre para actualizar la lista de tickets
      if (onUpdate) {
        onUpdate()
      }
    } catch (error) {
      console.error('Error adding final progress:', error)
    }
  }

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 3:
        return <ErrorIcon sx={{ color: '#ef4444', fontSize: 16 }} />
      case 2:
        return <WarningIcon sx={{ color: '#f59e0b', fontSize: 16 }} />
      case 1:
        return <InfoIcon sx={{ color: '#10b981', fontSize: 16 }} />
      default:
        return <InfoIcon sx={{ color: '#6b7280', fontSize: 16 }} />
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
        return 'Pendiente'
      case 2:
        return 'En Progreso'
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

  const handleDelete = () => {
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = () => {
    onDelete(ticket.id)
    setDeleteDialogOpen(false)
  }

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false)
  }

  // Estilo más rectangular y compacto
  const cardStyle = {
    background: '#282C34',
    backdropFilter: 'blur(10px)',
    border: 'none',
    outline: 'none',
    borderRadius: '8px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    minHeight: '80px',
    maxHeight: '100px',
    position: 'relative',
    overflow: 'hidden',
    opacity: isDragging ? 0.7 : 1,
    cursor: 'default',
    zIndex: 1,
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background:
        'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(16, 185, 129, 0.05) 100%)',
      zIndex: 0
    },
    '&:hover': {
      boxShadow: '0 8px 20px -3px rgba(59, 130, 246, 0.3), 0 4px 6px -2px rgba(59, 130, 246, 0.1)',
      border: '1px solid rgba(59, 130, 246, 0.4)',
      '&::before': {
        background:
          'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(16, 185, 129, 0.1) 100%)'
      }
    }
  }

  const getCategoryIcon = (categoryId) => {
    switch (categoryId) {
      case 1: // Desarrollo
        return <Code2Icon size={18} />
      case 3: // Análisis
        return <Waypoints size={18} />
      case 5: // Testing
        return <FlaskConical size={18} />
      case 6: // Fixes
        return <Bug size={18} />
      default:
        return <Code2Icon size={18} />
    }
  }

  return (
    <>
      <Card
        sx={{
          ...cardStyle,
          position: 'relative',
          padding: '0px !important',
          paddingLeft: '8px',
          '& .css-1unc5ft-MuiCardContent-root': {
            padding: '0px !important'
          },
          '::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '4px',
            height: '100%',
            zIndex: 5,
            background: getStatusColor(ticket.status)
          }
        }}
      >
        <CardContent
          sx={{
            position: 'relative',
            zIndex: 2,
            height: '200px',
            maxHeight: '100px',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          {/* Header compacto con #ticket y botones */}
          <Box
            sx={{ flexShrink: 0, mr: 1, display: 'flex', alignItems: 'stretch', height: '100%' }}
          >
            <Box
              {...dragHandleProps}
              sx={{
                background: '#3e4450',
                p: 0.2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                width: '45px',
                cursor: 'move',
                userSelect: 'none',
                alignSelf: 'stretch'
              }}
            >
              <DragIcon sx={{ color: '#d4d4d4a9', fontSize: 25, fontWeight: '100' }} size={16} />
            </Box>
          </Box>
          <Box
            sx={{
              position: 'relative',
              zIndex: 2,
              p: '8px',
              flex: 1,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%'
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={0.5}>
              <Box display="flex" alignItems="center" gap={1} onClick={handleDetailsClick}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    color: 'rgba(255, 255, 255, 0.95)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5
                  }}
                >
                  {getCategoryIcon(ticket?.category)} Ticket #{ticket?.ticket}
                </Typography>
              </Box>
              <Box display="flex" gap={0.5}>
                <Tooltip title="Eliminar ticket" arrow>
                  <IconButton
                    onClick={handleDelete}
                    size="small"
                    sx={{
                      background:
                        'linear-gradient(135deg, rgba(239, 68, 68, 0.8) 0%, rgba(220, 38, 38, 0.8) 100%)',
                      color: 'white',
                      width: 24,
                      height: 24,
                      zIndex: 10,
                      '&:hover': {
                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                        transform: 'scale(1.1)'
                      },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            {/* Título y descripción en una línea más compacta */}
            <Box mb={0.5}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: 'rgba(255, 255, 255, 0.95)',
                  lineHeight: 1.2,
                  mb: 0.2
                }}
              >
                {ticket.title}
              </Typography>

              <Box display="flex" alignItems="center" gap={0.3} maxWidth="100%">
                <Typography
                  variant="body2"
                  onDoubleClick={handleDescriptionDoubleClick}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.75rem',
                    lineHeight: 1.2,
                    cursor: 'pointer',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flex: 1,
                    '&:hover': {
                      color: 'rgba(255, 255, 255, 0.9)'
                    }
                  }}
                  title={fullPlainText}
                >
                  {previewText}
                </Typography>
                {truncated && (
                  <MoreHorizontal
                    size={14}
                    style={{ color: 'rgba(255,255,255,0.55)', flexShrink: 0 }}
                    title="Descripción truncada (doble click para ver detalles)"
                  />
                )}
              </Box>
            </Box>

            {/* Prioridad y status en una línea horizontal */}
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box display="flex" alignItems="center" gap={0.5}>
                {getPriorityIcon(ticket.priority)}
                <Typography
                  variant="caption"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontSize: '0.7rem'
                  }}
                >
                  {getPriorityLabel(ticket.priority)}
                </Typography>
              </Box>

              <Chip
                label={
                  ticket.status === 0
                    ? 'Abierto'
                    : ticket.status === 1
                      ? 'Pendiente'
                      : 'En Progreso'
                }
                size="small"
                sx={{
                  background: getStatusColor(ticket.status),
                  color: 'white',
                  fontWeight: 500,
                  fontSize: '0.6rem',
                  height: '18px',
                  '& .MuiChip-label': {
                    px: 0.75
                  }
                }}
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Modal de confirmación de eliminación */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCancelDelete}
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
          Confirmar eliminación
        </DialogTitle>
        <DialogContent>
          <Typography
            sx={{
              color: 'rgba(255, 255, 255, 0.8)'
            }}
          >
            ¿Estás seguro de que deseas eliminar este ticket? Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCancelDelete}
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
            onClick={handleConfirmDelete}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
              }
            }}
          >
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal de detalles del ticket */}
      <Dialog
        open={detailsDialogOpen}
        onClose={() => setDetailsDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: '#16191D',
            backdropFilter: 'blur(10px)',
            borderRadius: '12px',
            maxHeight: '80vh'
          }
        }}
      >
        <DialogTitle
          sx={{
            color: 'rgba(255, 255, 255, 0.95)',
            fontWeight: 500,
            borderBottom: '1px solid rgba(59, 130, 246, 0.2)',
            pb: 2
          }}
        >
          Detalles del Ticket #{ticket.ticket}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {/* Información básica del ticket */}
          <Box mb={3}>
            <Typography
              variant="h6"
              sx={{
                color: 'rgba(255, 255, 255, 0.95)',
                mb: 1
              }}
            >
              {ticket.title}
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: 'rgba(255, 255, 255, 0.8)',
                mb: 2,
                whiteSpace: 'pre-wrap'
              }}
            >
              {fullPlainText}
            </Typography>

            <Box display="flex" gap={2} mb={2}>
              <Chip
                icon={getPriorityIcon(ticket.priority)}
                label={`Prioridad: ${getPriorityLabel(ticket.priority)}`}
                size="small"
                sx={{
                  background: 'rgba(59, 130, 246, 0.2)',
                  color: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(59, 130, 246, 0.3)'
                }}
              />
              <Chip
                label={getStatusLabel(ticket.status)}
                size="small"
                sx={{
                  background: getStatusColor(ticket.status),
                  color: 'white'
                }}
              />
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(59, 130, 246, 0.2)', mb: 2 }} />

          {/* Lista de progresos */}
          <Box mb={3}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography
                variant="h6"
                sx={{
                  color: 'rgba(255, 255, 255, 0.95)'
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
                    '&:hover': {
                      borderColor: 'rgba(59, 130, 246, 0.8)',
                      background: 'rgba(59, 130, 246, 0.1)'
                    }
                  }}
                >
                  Agregar Progreso
                </Button>
                {ticket.status !== 2 && (
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<CheckCircleIcon />}
                    onClick={() => setFinalProgressDialogOpen(true)}
                    sx={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)'
                      }
                    }}
                  >
                    Marcar Completado
                  </Button>
                )}
              </Box>
            </Box>

            {ticketProgress.length > 0 ? (
              <List sx={{ maxHeight: '300px', overflow: 'auto' }}>
                {ticketProgress.map((progress, index) => (
                  <React.Fragment key={progress.id}>
                    <ListItem
                      sx={{
                        background: 'rgba(30, 41, 59, 0.3)',
                        borderRadius: '8px',
                        mb: 1,
                        border: '1px solid rgba(59, 130, 246, 0.2)'
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography
                            variant="body1"
                            sx={{
                              color: 'rgba(255, 255, 255, 0.95)',
                              fontWeight: 500
                            }}
                          >
                            {progress.progress_description}
                          </Typography>
                        }
                        secondary={
                          <Box
                            display="flex"
                            justifyContent="space-between"
                            alignItems="center"
                            mt={1}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                color: 'rgba(255, 255, 255, 0.7)'
                              }}
                            >
                              {new Date(progress.progress_date).toLocaleDateString('es-ES', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </Typography>
                            <Chip
                              icon={<ScheduleIcon sx={{ fontSize: 14 }} />}
                              label={`${progress.hours_worked} horas`}
                              size="small"
                              sx={{
                                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                color: 'white',
                                fontSize: '0.7rem',
                                height: '20px'
                              }}
                            />
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < ticketProgress.length - 1 && (
                      <Divider sx={{ borderColor: 'rgba(59, 130, 246, 0.1)', my: 0.5 }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Paper
                sx={{
                  p: 3,
                  textAlign: 'center',
                  background: 'rgba(30, 41, 59, 0.3)',
                  border: '1px solid rgba(59, 130, 246, 0.2)'
                }}
              >
                <Typography
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)'
                  }}
                >
                  No hay progresos registrados para este ticket
                </Typography>
              </Paper>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ borderTop: '1px solid rgba(59, 130, 246, 0.2)', pt: 2 }}>
          <Button
            onClick={() => setDetailsDialogOpen(false)}
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.1)'
              }
            }}
          >
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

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
          Agregar Progreso - Ticket #{ticket.ticket}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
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
            background:
              'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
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
          Marcar como Completado - Ticket #{ticket.ticket}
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
    </>
  )
}

PriorityItem.propTypes = {
  ticket: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  dragHandleProps: PropTypes.object,
  isDragging: PropTypes.bool,
  onViewTicket: PropTypes.func,
  onUpdate: PropTypes.func,
  onDelete: PropTypes.func
}

const PriorityQueue = ({ queue, onUpdateTickets, onDeleteTicket, onViewTicket, onRefresh }) => {
  const [ticketOrder, setTicketOrder] = useState([])
  const { setActiveTab } = useContext(AppContext)
  useEffect(() => {
    // Filtrar tickets resueltos (status = 2) y cancelados (status = 3)
    const activeTickets = (queue || []).filter((ticket) => ticket.status !== 3)

    // Solo actualizar si realmente cambió el contenido, no solo la referencia
    setTicketOrder((prevOrder) => {
      if (JSON.stringify(prevOrder) === JSON.stringify(activeTickets)) {
        return prevOrder
      }
      return activeTickets
    })
  }, [queue])

  const onDragEnd = useCallback(
    (result) => {
      const { destination, source } = result

      // Si no hay destino (se soltó fuera del área de drop)
      if (!destination) {
        return
      }

      // Si se soltó en la misma posición
      if (destination.index === source.index) {
        return
      }

      // Reordenar los tickets
      const newTicketOrder = Array.from(ticketOrder)
      const [reorderedItem] = newTicketOrder.splice(source.index, 1)
      newTicketOrder.splice(destination.index, 0, reorderedItem)

      // Actualizar el estado local
      setTicketOrder(newTicketOrder)

      // Notificar al componente padre con la nueva cola ordenada
      if (onUpdateTickets) {
        const allQueueTickets = queue || []
        const inactiveTickets = allQueueTickets.filter(
          (ticket) => ticket.status === 2 || ticket.status === 3
        )
        onUpdateTickets([...newTicketOrder, ...inactiveTickets])
      }
    },
    [ticketOrder, onUpdateTickets, queue]
  )

  if (!ticketOrder || ticketOrder.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '300px',
          background:
            'linear-gradient(135deg, rgba(15, 23, 42, 0.3) 0%, rgba(30, 41, 59, 0.3) 100%)',
          backdropFilter: 'blur(5px)',
          borderRadius: '12px',
          border: '1px solid rgba(59, 130, 246, 0.1)',
          p: 4
        }}
      >
        <InfoIcon
          sx={{
            fontSize: 48,
            color: 'rgba(59, 130, 246, 0.6)',
            mb: 2
          }}
        />
        <Typography
          variant="h6"
          sx={{
            color: 'rgba(255, 255, 255, 0.8)',
            textAlign: 'center',
            fontWeight: 500
          }}
        >
          No hay tickets en la cola de prioridades
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: 'rgba(255, 255, 255, 0.6)',
            textAlign: 'center',
            mt: 1
          }}
        >
          Los tickets aparecerán aquí cuando se agreguen al sistema
        </Typography>
      </Box>
    )
  }
  const handleHistorical = () => {
    setActiveTab(1)
  }
  const isPanelMode = localStorage.getItem('isPanelMode') === 'true'

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Box
        sx={{
          height: isPanelMode ? 'calc(100% - 64px)' : 'calc(100%)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2 }}>
          <Typography
            variant="h5"
            sx={{
              color: 'rgba(255, 255, 255, 0.95)',
              fontWeight: 500,
              textAlign: 'center',
              flexShrink: 0,
              verticalAlign: 'middle',
              display: 'flex',
              alignItems: 'center',
              fontSize: '1.3rem',
              textTransform: 'none'
            }}
          >
            Tickets
          </Typography>
          <Button
            onClick={handleHistorical}
            color="primary"
            variant="contained"
            sx={{
              fontSize: '0.8rem',
              color: 'rgba(255, 255, 255, 0.8)',
              backgroundColor: '#282C34',
              padding: '3px 12px',
              borderRadius: '8px',
              boxShadow: 'none',
              textTransform: 'none',
              '&:hover': {
                backgroundColor: '#30343d',
                color: 'white',
                cursor: 'pointer'
              }
            }}
          >
            Historial
          </Button>
        </Box>

        <Droppable droppableId="priority-queue">
          {(provided) => (
            <Box
              ref={provided.innerRef}
              {...provided.droppableProps}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                flex: 1,
                minHeight: 0,
                px: 1
              }}
            >
              {ticketOrder.map((ticket, index) => (
                <Draggable key={ticket.id} draggableId={ticket.id.toString()} index={index}>
                  {(provided, snapshot) => (
                    <Box ref={provided.innerRef} {...provided.draggableProps} sx={{ mb: 1 }}>
                      <PriorityItem
                        ticket={ticket}
                        index={index}
                        onDelete={onDeleteTicket}
                        onViewTicket={onViewTicket}
                        onUpdate={onRefresh}
                        isDragging={snapshot.isDragging}
                        dragHandleProps={provided.dragHandleProps}
                      />
                    </Box>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </Box>
          )}
        </Droppable>
      </Box>
    </DragDropContext>
  )
}

PriorityQueue.propTypes = {
  queue: PropTypes.array.isRequired,
  onUpdateTickets: PropTypes.func.isRequired,
  onDeleteTicket: PropTypes.func.isRequired,
  onViewTicket: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired
}
export default PriorityQueue
