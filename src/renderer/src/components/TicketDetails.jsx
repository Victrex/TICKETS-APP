import { useState, useEffect, useContext, useCallback, useMemo } from 'react'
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
  CircularProgress
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  ExpandMore as ExpandMoreIcon,
  Edit as EditIcon
} from '@mui/icons-material'
import PropTypes from 'prop-types'
import { Rocket, Trash } from 'lucide-react'
import { AppContext } from '../context/AppContext'
import ZenMode from './ZenMode'
import ProgressDialog from './ProgressDialog'

const TicketDetails = ({ ticket, onBack, onTicketUpdate }) => {
  const { isPanelMode } = useContext(AppContext)
  const { ticketProgress, setTicketProgress } = useContext(AppContext)
  const [progressDialogOpen, setProgressDialogOpen] = useState(false)
  const [finalProgressDialogOpen, setFinalProgressDialogOpen] = useState(false)
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])

  // Estados para agregar progreso
  const [newProgressDescription, setNewProgressDescription] = useState('')
  const [newProgressHours, setNewProgressHours] = useState('')
  const [newProgressCategory, setNewProgressCategory] = useState(0)
  const [newProgressDate, setNewProgressDate] = useState(new Date().toISOString().split('T')[0])
  const [isEditingProgress, setIsEditingProgress] = useState(false)
  const [editingProgressId, setEditingProgressId] = useState(null)
  const { isZenMode, setIsZenMode, setCurrentMode } = useContext(AppContext)
  const [isNewProgress, setIsNewProgress] = useState(true)
  const [progressId, setProgressId] = useState(null)

  // --- Sanitización de la descripción (permitiendo formato e imágenes) ---
  const sanitizeDescription = useCallback((html) => {
    if (!html || typeof html !== 'string') return ''
    // Crear contenedor temporal
    const temp = document.createElement('div')
    temp.innerHTML = html

    const ALLOWED_TAGS = new Set([
      'P',
      'BR',
      'STRONG',
      'B',
      'EM',
      'I',
      'U',
      'UL',
      'OL',
      'LI',
      'A',
      'IMG',
      'H1',
      'H2',
      'H3',
      'H4',
      'PRE',
      'CODE',
      'BLOCKQUOTE',
      'SPAN'
    ])
    const URL_ATTRS = ['href', 'src']

    const sanitizeNode = (node) => {
      if (node.nodeType === 1) {
        const tagName = node.tagName.toUpperCase()
        if (!ALLOWED_TAGS.has(tagName)) {
          // Reemplazar por su texto interno
          const text = document.createTextNode(node.textContent || '')
          node.parentNode?.replaceChild(text, node)
          return
        }
        // Limpiar atributos peligrosos
        for (const attr of [...node.attributes]) {
          const name = attr.name.toLowerCase()
          const value = attr.value
          if (name.startsWith('on')) {
            node.removeAttribute(attr.name)
            continue
          }
          if (['style'].includes(name)) {
            // Opcional: podríamos eliminar style para mayor seguridad
            node.removeAttribute(attr.name)
            continue
          }
          if (URL_ATTRS.includes(name)) {
            // Validar protocolo seguro
            if (/^javascript:/i.test(value)) {
              node.removeAttribute(attr.name)
              continue
            }
            // Forzar links externos a abrir nueva pestaña (solo <a>)
            if (tagName === 'A' && name === 'href') {
              try {
                const url = new URL(value, window.location.origin)
                if (url.origin !== window.location.origin) {
                  node.setAttribute('target', '_blank')
                  node.setAttribute('rel', 'noopener noreferrer')
                }
              } catch {
                // Si no es URL válida, dejar como está (puede ser relativa)
              }
            }
          }
          // Atributos permitidos específicos
          if (tagName === 'IMG') {
            if (!['src', 'alt', 'title', 'width', 'height'].includes(name)) {
              node.removeAttribute(attr.name)
            }
          }
          if (tagName === 'A') {
            if (!['href', 'title', 'target', 'rel'].includes(name)) {
              node.removeAttribute(attr.name)
            }
          }
        }
        // Recorrer hijos
        for (const child of [...node.childNodes]) {
          sanitizeNode(child)
        }
      }
    }

    for (const child of [...temp.childNodes]) {
      sanitizeNode(child)
    }

    // Ajustes de presentación: envolver imágenes grandes
    temp.querySelectorAll('img').forEach((img) => {
      img.removeAttribute('width')
      img.removeAttribute('height')
      img.style.maxWidth = '100%'
      img.style.height = 'auto'
      img.style.borderRadius = '6px'
      img.style.display = 'block'
      img.style.margin = '8px 0'
    })

    return temp.innerHTML.trim()
  }, [])

  // Estado actual del ticket (debe declararse antes de los useMemo que lo usan)
  const [currentTicket, setCurrentTicket] = useState(ticket)

  const sanitizedDescription = useMemo(
    () => sanitizeDescription(currentTicket?.description || ''),
    [currentTicket?.description, sanitizeDescription]
  )
  const descriptionHTML = useMemo(
    () => sanitizedDescription || '<em style="opacity:.6">Sin descripción</em>',
    [sanitizedDescription]
  )

  // Categorías de progreso
  const progressCategories = [
    { value: 'Desarrollo', label: 'Desarrollo', color: '#3b82f6' },
    { value: 'Fixes', label: 'Corrección', color: '#ef4444' },
    { value: 'Testing', label: 'Pruebas', color: '#f59e0b' },
    { value: 'Análisis', label: 'Análisis', color: '#10b981' },
    { value: 'Revisión', label: 'Revisión', color: '#8b5cf6' },
    { value: 'Reunión', label: 'Reunión', color: '#06b6d4' }
  ]

  const loadTicketProgress = useCallback(async () => {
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
  }, [setTicketProgress, ticket.id])

  const handleOpenEditProgress = async (progress) => {
    setIsEditingProgress(true)
    setEditingProgressId(progress.id)
    setNewProgressDescription(progress.progress_description || '')
    setNewProgressHours(progress.hours_worked || '')
    setNewProgressCategory(progress.category || 0)
    // Extraer solo la fecha (YYYY-MM-DD) del formato 'YYYY-MM-DD HH:MM:SS' o 'YYYY-MM-DDTHH:MM:SS'
    setNewProgressDate(
      progress.progress_date
        ? progress.progress_date.split(/[T\s]/)[0]
        : new Date().toISOString().split('T')[0]
    )
    setProgressDialogOpen(true)
  }

  const handleAddProgress = async () => {
    if (!newProgressDescription.trim() || !newProgressHours || newProgressCategory === 0) {
      return
    }
    const hours = Math.floor(newProgressHours)
    const minutes = Math.floor((newProgressHours - hours) * 60)

    // Convertir fecha YYYY-MM-DD a formato local con hora actual
    const formatProgressDate = (dateStr) => {
      const now = new Date()
      const pad = (n) => n.toString().padStart(2, '0')
      return `${dateStr} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
    }

    const formattedDate = formatProgressDate(newProgressDate)

    try {
      if (isEditingProgress) {
        // Actualizar progreso existente
        await window.api.updateProgress(editingProgressId, {
          progress_description: newProgressDescription,
          hours_worked: parseFloat(newProgressHours),
          time_recorded: `${hours.toString().padStart(2, '0')}:${minutes
            .toString()
            .padStart(2, '0')}:00`,
          category: newProgressCategory,
          progress_date: formattedDate
        })
      } else {
        // Agregar nuevo progreso
        await window.api.addTicketProgress({
          ticket_id: ticket.id,
          progress_description: newProgressDescription,
          hours_worked: parseFloat(newProgressHours),
          time_recorded: `${hours.toString().padStart(2, '0')}:${minutes
            .toString()
            .padStart(2, '0')}:00`,
          category: newProgressCategory,
          percentage_completed: Math.min(ticket.status === 2 ? 100 : 75, 100),
          progress_date: formattedDate
        })
      }

      setNewProgressDescription('')
      setNewProgressHours('')
      setNewProgressCategory(0)
      setNewProgressDate(new Date().toISOString().split('T')[0])
      setIsEditingProgress(false)
      setEditingProgressId(null)
      setProgressDialogOpen(false)
      loadTicketProgress()
    } catch (error) {
      console.error('Error saving progress:', error)
    }
  }

  const handleCloseProgressDialog = () => {
    setProgressDialogOpen(false)
    setIsEditingProgress(false)
    setEditingProgressId(null)
    setNewProgressDescription('')
    setNewProgressHours('')
    setNewProgressCategory(0)
    setNewProgressDate(new Date().toISOString().split('T')[0])
  }

  const handleCompleteTicket = async () => {
    try {
      // Actualizar el ticket a "Hecho" (status 3)
      await window.api.updateTicketById(ticket.id, { status: 3 })

      // Cerrar el modal
      setFinalProgressDialogOpen(false)

      // Actualizar el ticket local inmediatamente
      const updatedTicket = { ...ticket, status: 3 }
      setCurrentTicket(updatedTicket)

      // Recargar el progreso
      await loadTicketProgress()

      // Notificar al componente padre sobre el cambio para que recargue la lista
      if (onTicketUpdate) {
        await onTicketUpdate()
      }
    } catch (error) {
      console.error('Error completing ticket:', error)
      alert('Error al completar el ticket: ' + error.message)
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
      case 3:
        return 'Hecho'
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
      case 3:
        return 'rgba(16, 185, 129, 0.8)'
      default:
        return 'rgba(107, 114, 128, 0.8)'
    }
  }

  const containerStyle = {
    height: isPanelMode ? 'calc(100vh - 70px)' : 'calc(100vh - 160px)',
    overflowY: 'auto',
    overflowX: 'hidden',
    background: isPanelMode ? '#16191D' : '#16191D',
    backdropFilter: 'blur(10px)',
    position: 'relative',
    width: '100%',
    boxSizing: 'border-box',
    '&::-webkit-scrollbar': {
      width: isPanelMode ? '4px' : '6px'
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

  const handleZenMode = async () => {
    setIsZenMode(!isZenMode)
    setIsNewProgress(true)

    if (window.api?.setMode) {
      const currentMode = await window.api.getCurrentMode()
      switch (currentMode) {
        case 'normal':
          window.api.setMode('zen')
          setIsZenMode(true)
          setCurrentMode('zen')
          break
        case 'zen':
          window.api.setMode('normal')
          setIsZenMode(false)
          setCurrentMode('normal')
          break
        case 'panel':
          window.api.setMode('zen')
          setIsZenMode(true)
          setCurrentMode('zen')
          break
        default:
          break
      }
    }
  }

  const handleContinueProgress = async (progressIdToContinue) => {
    try {
      // Buscar el progreso original
      const original = ticketProgress.find((p) => p.id === progressIdToContinue)
      if (!original) return

      const originalDate = new Date(original.progress_date)
      const today = new Date()
      const isSameDay =
        originalDate.getFullYear() === today.getFullYear() &&
        originalDate.getMonth() === today.getMonth() &&
        originalDate.getDate() === today.getDate()

      let newProgressId = progressIdToContinue

      // Si es un día distinto, crear un nuevo progreso clonando descripción y categoría
      if (!isSameDay) {
        try {
          const clone = await window.api.addTicketProgress({
            ticket_id: ticket.id,
            progress_description: original.progress_description,
            hours_worked: 0,
            percentage_completed: original.percentage_completed || 0,
            category: original.category || null
          })
          newProgressId = clone?.id || progressIdToContinue
          // Refrescar lista de progresos para reflejar el nuevo
          await loadTicketProgress()
        } catch (e) {
          console.error('Error clonando progreso para nuevo día:', e)
        }
      }

      setIsNewProgress(false)
      setProgressId(newProgressId)
      setIsZenMode(true)

      if (window.api?.setMode) {
        const currentMode = await window.api.getCurrentMode()
        if (currentMode === 'panel' || currentMode === 'normal') {
          window.api.setMode('zen')
          setCurrentMode('zen')
        }
      }
    } catch (err) {
      console.error('Error al continuar progreso:', err)
    }
  }

  const handleDeleteProgress = async (progressIdToDelete) => {
    try {
      await window.api.deleteProgress(progressIdToDelete)
      loadTicketProgress()
    } catch (error) {
      console.error('Error deleting progress:', error)
    }
  }

  useEffect(() => {
    if (ticket) {
      setCurrentTicket(ticket)
      loadTicketProgress()
    }
  }, [loadTicketProgress, ticket])

  useEffect(() => {
    const fetchCategories = async () => {
      const categories = await window.api.getCategories().then((cats) => {
        return cats
      })
      setCategories(categories || [])
    }

    fetchCategories()
  }, [])

  return (
    <div className="mt-0">
      {isZenMode ? (
        <ZenMode ticket={ticket} isNewProgress={isNewProgress} progressId={progressId} />
      ) : (
        <Box sx={containerStyle}>
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 10,
              background: '#16191D',
              backdropFilter: 'blur(10px)',
              p: isPanelMode ? 1 : 2,
              borderBottom: '1px solid rgba(59, 130, 246, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: isPanelMode ? 1 : 2
            }}
          >
            <Tooltip title="Volver a la lista">
              <IconButton
                onClick={onBack}
                sx={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  background: 'linear-gradient(135deg, #16191D 0%, #2d343b 100%)'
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
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                fontSize: isPanelMode ? '0.85rem' : '1rem'
              }}
            >
              Detalles del Ticket #{ticket.ticket}
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Button
              onClick={handleZenMode}
              color="primary"
              variant="contained"
              sx={{
                fontSize: '0.8rem',
                color: 'rgba(255, 255, 255, 0.8)',
                backgroundColor: '#10b981',
                padding: '6px 3px',
                borderRadius: '8px',
                boxShadow: 'none',
                textTransform: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                width: 'fit-content',
                transition: 'background-color 0.3s ease',
                '& span': {
                  maxWidth: 0,
                  opacity: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  transition: 'max-width 0.4s ease, opacity 0.3s ease',
                  display: 'inline-block'
                },
                '&:hover': {
                  backgroundColor: '#059669',
                  color: 'white',
                  cursor: 'pointer',
                  '& span': {
                    maxWidth: 100, // ajusta según el texto
                    opacity: 1
                  }
                }
              }}
            >
              <span className="font-bold">Trabajar</span>
              <Rocket />
            </Button>
          </Box>

          <Box sx={{ p: isPanelMode ? 1.5 : 3 }}>
            <Stack spacing={isPanelMode ? 1.5 : 3}>
              <Card
                sx={{
                  background: '#282C34',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid #323741',
                  borderRadius: '12px'
                }}
              >
                <Accordion
                  open={statusDialogOpen}
                  sx={{
                    background: '#282C34',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid #323741',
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
                      },
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 2
                    }}
                  >
                    <Typography
                      variant={isPanelMode ? 'h6' : 'h5'}
                      sx={{
                        color: 'rgba(255, 255, 255, 0.95)',
                        fontWeight: 400,
                        fontSize: isPanelMode ? '0.85rem' : '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                      }}
                    >
                      <strong>Título:</strong>
                      {ticket.title.length > 15 ? ticket.title.slice(0, 15) + '...' : ticket.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.95)',
                        fontWeight: 400,
                        ml: 'auto',
                        fontSize: isPanelMode ? '0.85rem' : '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                      }}
                    >
                      <strong>Total Horas:</strong> {getTotalHours()} h
                    </Typography>
                  </AccordionSummary>
                  <Box sx={{ pl: isPanelMode ? 2 : 3, pr: isPanelMode ? 2 : 3, pb: 2 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.75)',
                        mb: 2,
                        fontWeight: 300,
                        fontSize: isPanelMode ? '0.75rem' : '0.875rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                      }}
                    >
                      <strong>Título:</strong>
                      {ticket.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.75)',
                        mb: 2,
                        fontWeight: 300,
                        fontSize: isPanelMode ? '0.75rem' : '0.875rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                      }}
                    >
                      <strong>Categoría:</strong> {getCategoryLabel(ticket.category_name || 'DEV')}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.75)',
                        mb: 2,
                        fontWeight: 300,
                        fontSize: isPanelMode ? '0.75rem' : '0.875rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                      }}
                    >
                      <strong>Creado el:</strong>{' '}
                      {new Date(ticket.created_at).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.75)',
                        mb: 2,
                        fontWeight: 300,
                        fontSize: isPanelMode ? '0.75rem' : '0.875rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                      }}
                    >
                      <strong>Actualizado el:</strong>{' '}
                      {new Date(ticket.updated_at).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Typography>
                    <Box display="flex" gap={2} flexWrap="wrap" mb={2}>
                      <Chip
                        icon={getPriorityIcon(ticket.priority)}
                        label={`Prioridad: ${getPriorityLabel(ticket.priority)}`}
                        sx={{
                          background: 'rgba(59, 130, 246, 0.2)',
                          color: 'rgba(255, 255, 255, 0.9)',
                          border: '1px solid rgba(59, 130, 246, 0.3)',
                          fontSize: isPanelMode ? '0.75rem' : '0.875rem',
                          padding: isPanelMode ? '2px 4px' : '3px 6px'
                        }}
                      />
                      <Chip
                        label={getStatusLabel(currentTicket?.status)}
                        sx={{
                          background: getStatusColor(currentTicket?.status),
                          color: 'white',
                          fontSize: isPanelMode ? '0.75rem' : '0.875rem',
                          padding: isPanelMode ? '2px 4px' : '3px 6px'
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
                          maxHeight: isPanelMode ? '120px' : '300px',
                          overflowY: 'auto',
                          '&::-webkit-scrollbar': {
                            width: isPanelMode ? '3px' : '4px'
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
                            color: 'rgba(255, 255, 255, 0.85)',
                            lineHeight: 1.6,
                            fontSize: isPanelMode ? '0.875rem' : '1rem',
                            '& img': {
                              maxWidth: '100%',
                              borderRadius: '6px',
                              display: 'block',
                              my: 1
                            },
                            '& a': {
                              color: '#60a5fa',
                              textDecoration: 'underline'
                            },
                            '& pre': {
                              background: '#1e293b',
                              padding: '12px',
                              borderRadius: '8px',
                              overflowX: 'auto'
                            },
                            '& code': {
                              background: '#334155',
                              padding: '2px 4px',
                              borderRadius: '4px',
                              fontSize: '0.85em'
                            },
                            '& ul, & ol': {
                              paddingLeft: '1.25rem',
                              marginY: '0.5rem'
                            },
                            '& li': {
                              marginBottom: '0.25rem'
                            },
                            '& blockquote': {
                              borderLeft: '4px solid #3b82f6',
                              paddingLeft: '12px',
                              margin: '8px 0',
                              color: 'rgba(255,255,255,0.7)',
                              fontStyle: 'italic'
                            }
                          }}
                          component="div"
                          dangerouslySetInnerHTML={{ __html: descriptionHTML }}
                        />
                      </AccordionDetails>
                    </Accordion>
                  </Box>
                </Accordion>
              </Card>
              {/* Historial de progresos */}
              <Card
                sx={{
                  background: '#282C34',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid #323741',
                  borderRadius: '12px'
                }}
              >
                <CardContent sx={{ p: isPanelMode ? 2 : 3 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems={isPanelMode ? 'flex-start' : 'center'}
                    mb={3}
                    flexDirection={isPanelMode ? 'column' : 'row'}
                    gap={isPanelMode ? 2 : 0}
                  >
                    <Typography
                      variant={isPanelMode ? 'subtitle1' : 'h6'}
                      sx={{
                        color: 'rgba(255, 255, 255, 0.95)',
                        fontWeight: 600,
                        mb: isPanelMode ? 0 : 0,
                        fontSize: isPanelMode ? '0.9rem' : '1rem'
                      }}
                    >
                      Historial de Progresos
                    </Typography>
                    <Box
                      display="flex"
                      gap={1}
                      flexDirection={isPanelMode ? 'row' : 'row'}
                      flexWrap="wrap"
                      justifyContent={isPanelMode ? 'stretch' : 'flex-end'}
                      width={isPanelMode ? '100%' : 'auto'}
                    >
                      <Button
                        variant="outlined"
                        size={isPanelMode ? 'small' : 'medium'}
                        startIcon={<AddIcon />}
                        onClick={() => setProgressDialogOpen(true)}
                        sx={{
                          borderColor: 'rgba(59, 130, 246, 0.5)',
                          color: 'rgba(255, 255, 255, 0.9)',
                          fontSize: isPanelMode ? '0.7rem' : '0.875rem',
                          minWidth: isPanelMode ? 'auto' : '140px',
                          flex: isPanelMode ? 1 : 'none',
                          padding: isPanelMode ? '4px 8px' : '6px 16px',
                          '&:hover': {
                            borderColor: 'rgba(59, 130, 246, 0.8)',
                            background: 'rgba(59, 130, 246, 0.1)'
                          }
                        }}
                        disabled={currentTicket?.status === 2}
                      >
                        {isPanelMode ? 'Agregar' : 'Agregar Progreso'}
                      </Button>
                      {currentTicket?.status !== 3 && (
                        <Button
                          variant="contained"
                          size={isPanelMode ? 'small' : 'medium'}
                          startIcon={<CheckCircleIcon />}
                          onClick={() => setFinalProgressDialogOpen(true)}
                          sx={{
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            fontSize: isPanelMode ? '0.7rem' : '0.875rem',
                            minWidth: isPanelMode ? 'auto' : '120px',
                            flex: isPanelMode ? 1 : 'none',
                            padding: isPanelMode ? '4px 8px' : '6px 16px',
                            '&:hover': {
                              background: 'linear-gradient(135deg, #059669 0%, #047857 100%)'
                            }
                          }}
                        >
                          {isPanelMode ? 'Completar' : 'Completar'}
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
                        minHeight: isPanelMode ? '100px' : '150px'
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
                        maxHeight: isPanelMode ? '200px' : '400px',
                        '&::-webkit-scrollbar': {
                          width: isPanelMode ? '4px' : '6px'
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
                                background: '#1f2937',
                                color: '#ffffff',
                                fontWeight: 600,
                                borderBottom: '1px solid rgba(75, 85, 99, 0.3)'
                              }}
                            >
                              Fecha
                            </TableCell>
                            <TableCell
                              sx={{
                                background: '#1f2937',
                                color: '#ffffff',
                                fontWeight: 600,
                                borderBottom: '1px solid rgba(75, 85, 99, 0.3)'
                              }}
                            >
                              Categoría
                            </TableCell>
                            <TableCell
                              sx={{
                                background: '#1f2937',
                                color: '#ffffff',
                                fontWeight: 600,
                                borderBottom: '1px solid rgba(75, 85, 99, 0.3)'
                              }}
                            >
                              Descripción
                            </TableCell>
                            <TableCell
                              sx={{
                                background: '#1f2937',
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
                                background: '#1f2937',
                                color: '#ffffff',
                                fontWeight: 600,
                                borderBottom: '1px solid rgba(75, 85, 99, 0.3)',
                                textAlign: 'center'
                              }}
                            >
                              Acciones
                            </TableCell>
                            {/* <TableCell
                          sx={{
                            background: '#1f2937',
                            color: '#ffffff',
                            fontWeight: 600,
                            borderBottom: '1px solid rgba(75, 85, 99, 0.3)',
                            textAlign: 'center'
                          }}
                        >
                          Progreso
                        </TableCell> */}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {ticketProgress.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={4}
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
                                sx={{
                                  bgcolor: '#202631',
                                  '&:hover': { backgroundColor: '#282C34' }
                                }}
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
                                    label={getCategoryLabel(progress.category_name || 'DEV')}
                                    size="small"
                                    sx={{
                                      backgroundColor: `${getCategoryColor(progress.category_name || 'DEV')}20`,
                                      color: getCategoryColor(progress.category_name || 'DEV'),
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
                                  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                                    <Tooltip title="Editar progreso">
                                      <IconButton
                                        onClick={() => handleOpenEditProgress(progress)}
                                        size="small"
                                        sx={{
                                          color: '#3b82f6',
                                          transition: 'all 0.3s ease',
                                          '&:hover': {
                                            color: '#60a5fa',
                                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                            transform: 'scale(1.1)'
                                          }
                                        }}
                                      >
                                        <EditIcon sx={{ fontSize: 18 }} />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Continuar con este progreso">
                                      <IconButton
                                        onClick={() => handleContinueProgress(progress.id)}
                                        size="small"
                                        sx={{
                                          color: '#10b981',
                                          transition: 'all 0.3s ease',
                                          '&:hover': {
                                            color: '#34d399',
                                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                            transform: 'scale(1.1)'
                                          }
                                        }}
                                      >
                                        <Rocket size={18} />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Eliminar progreso">
                                      <IconButton
                                        onClick={() => handleDeleteProgress(progress.id)}
                                        size="small"
                                        sx={{
                                          color: '#ef4444',
                                          transition: 'all 0.3s ease',
                                          '&:hover': {
                                            color: '#f87171',
                                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                            transform: 'scale(1.1)'
                                          }
                                        }}
                                      >
                                        <Trash size={18} sx={{ fontSize: 18 }} />
                                      </IconButton>
                                    </Tooltip>
                                  </Box>
                                </TableCell>
                                {/* <TableCell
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
                            </TableCell> */}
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

          {/* Modal para agregar/editar progreso */}
          <ProgressDialog
            open={progressDialogOpen}
            onClose={handleCloseProgressDialog}
            isEditing={isEditingProgress}
            ticketId={ticket.id}
            category={newProgressCategory}
            setCategory={setNewProgressCategory}
            description={newProgressDescription}
            setDescription={setNewProgressDescription}
            hours={newProgressHours}
            setHours={setNewProgressHours}
            progressDate={newProgressDate}
            setProgressDate={setNewProgressDate}
            categories={categories}
            onSubmit={handleAddProgress}
          />

          {/* Modal para progreso final */}
          <Dialog
            open={finalProgressDialogOpen}
            onClose={() => setFinalProgressDialogOpen(false)}
            maxWidth="md"
            fullWidth
            PaperProps={{
              sx: {
                background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '16px',
                boxShadow: '0 24px 48px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(16, 185, 129, 0.1)',
                overflow: 'hidden'
              }
            }}
            BackdropProps={{
              sx: {
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(8px)'
              }
            }}
          >
            <Box
              sx={{
                background:
                  'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(34, 197, 94, 0.1) 100%)',
                borderBottom: '1px solid rgba(16, 185, 129, 0.2)',
                p: 3
              }}
            >
              <DialogTitle
                sx={{
                  color: 'rgba(255, 255, 255, 0.95)',
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  p: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #10b981 0%, #22c55e 100%)',
                    boxShadow: '0 0 8px rgba(16, 185, 129, 0.5)'
                  }}
                />
                Marcar como Completado - Ticket #{ticket.id}
              </DialogTitle>
            </Box>

            <DialogContent sx={{ p: 3, pt: 3 }}>
              <Stack spacing={3}>
                <Box>
                  <Typography
                    sx={{
                      color: 'rgba(255, 255, 255, 0.8)',
                      fontSize: '1rem',
                      mb: 2
                    }}
                  >
                    ¿Estás seguro de que deseas marcar este ticket como completado?
                  </Typography>
                  <Typography
                    sx={{
                      color: 'rgba(255, 255, 255, 0.6)',
                      fontSize: '0.875rem'
                    }}
                  >
                    El ticket se cerrará y se marcará como &quot;Hecho&quot;.
                  </Typography>
                </Box>
              </Stack>
            </DialogContent>

            <Box
              sx={{
                background: 'rgba(16, 185, 129, 0.05)',
                borderTop: '1px solid rgba(16, 185, 129, 0.2)',
                p: 3
              }}
            >
              <DialogActions sx={{ p: 0, gap: 2 }}>
                <Button
                  onClick={() => setFinalProgressDialogOpen(false)}
                  variant="outlined"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.8)',
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    px: 3,
                    py: 1,
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: 500,
                    '&:hover': {
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)'
                    }
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleCompleteTicket}
                  variant="contained"
                  sx={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    px: 4,
                    py: 1,
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: 600,
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                      boxShadow: '0 6px 16px rgba(16, 185, 129, 0.4)',
                      transform: 'translateY(-1px)'
                    },
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  Sí, completar
                </Button>
              </DialogActions>
            </Box>
          </Dialog>

          {/* Modal para cambiar estado */}
          <Dialog
            open={statusDialogOpen}
            onClose={() => setStatusDialogOpen(false)}
            maxWidth="md"
            fullWidth
            PaperProps={{
              sx: {
                background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                borderRadius: '16px',
                boxShadow: '0 24px 48px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(139, 92, 246, 0.1)',
                overflow: 'hidden'
              }
            }}
            BackdropProps={{
              sx: {
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(8px)'
              }
            }}
          >
            <Box
              sx={{
                background:
                  'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
                borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
                p: 3
              }}
            >
              <DialogTitle
                sx={{
                  color: 'rgba(255, 255, 255, 0.95)',
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  p: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
                    boxShadow: '0 0 8px rgba(139, 92, 246, 0.5)'
                  }}
                />
                Cambiar Estado - Ticket #{ticket.id}
              </DialogTitle>
            </Box>

            <DialogContent sx={{ p: 3, pt: 3 }}>
              <Stack spacing={3}>
                {/* Estado actual */}
                <Box>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontWeight: 600,
                      mb: 1.5,
                      fontSize: '0.875rem'
                    }}
                  >
                    Estado actual
                  </Typography>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: '8px',
                      background: 'rgba(139, 92, 246, 0.1)',
                      border: '1px solid rgba(139, 92, 246, 0.2)'
                    }}
                  >
                    <Typography
                      sx={{
                        color: 'rgba(255, 255, 255, 0.9)',
                        fontWeight: 500
                      }}
                    >
                      {getStatusLabel(currentTicket?.status)}
                    </Typography>
                  </Box>
                </Box>

                {/* Opciones de estado */}
                <Box>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontWeight: 600,
                      mb: 1.5,
                      fontSize: '0.875rem'
                    }}
                  >
                    Seleccionar nuevo estado
                  </Typography>
                  <Stack spacing={2}>
                    <Button
                      variant={currentTicket?.status === 0 ? 'contained' : 'outlined'}
                      onClick={() => handleStatusChange(0)}
                      sx={{
                        justifyContent: 'flex-start',
                        color: 'rgba(255, 255, 255, 0.9)',
                        borderColor: 'rgba(107, 114, 128, 0.3)',
                        backgroundColor:
                          currentTicket?.status === 0
                            ? 'rgba(107, 114, 128, 0.2)'
                            : 'rgba(255, 255, 255, 0.02)',
                        borderRadius: '8px',
                        py: 1.5,
                        px: 3,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          backgroundColor: 'rgba(107, 114, 128, 0.1)',
                          borderColor: 'rgba(107, 114, 128, 0.5)',
                          transform: 'translateY(-1px)'
                        },
                        transition: 'all 0.2s ease-in-out'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: '#6b7280',
                            boxShadow: '0 0 6px rgba(107, 114, 128, 0.4)'
                          }}
                        />
                        Abierto
                      </Box>
                    </Button>

                    <Button
                      variant={currentTicket?.status === 1 ? 'contained' : 'outlined'}
                      onClick={() => handleStatusChange(1)}
                      sx={{
                        justifyContent: 'flex-start',
                        color: 'rgba(255, 255, 255, 0.9)',
                        borderColor: 'rgba(245, 158, 11, 0.3)',
                        backgroundColor:
                          currentTicket?.status === 1
                            ? 'rgba(245, 158, 11, 0.2)'
                            : 'rgba(255, 255, 255, 0.02)',
                        borderRadius: '8px',
                        py: 1.5,
                        px: 3,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          backgroundColor: 'rgba(245, 158, 11, 0.1)',
                          borderColor: 'rgba(245, 158, 11, 0.5)',
                          transform: 'translateY(-1px)'
                        },
                        transition: 'all 0.2s ease-in-out'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: '#f59e0b',
                            boxShadow: '0 0 6px rgba(245, 158, 11, 0.4)'
                          }}
                        />
                        En Progreso
                      </Box>
                    </Button>

                    <Button
                      variant={currentTicket?.status === 2 ? 'contained' : 'outlined'}
                      onClick={() => handleStatusChange(2)}
                      sx={{
                        justifyContent: 'flex-start',
                        color: 'rgba(255, 255, 255, 0.9)',
                        borderColor: 'rgba(34, 197, 94, 0.3)',
                        backgroundColor:
                          currentTicket?.status === 2
                            ? 'rgba(34, 197, 94, 0.2)'
                            : 'rgba(255, 255, 255, 0.02)',
                        borderRadius: '8px',
                        py: 1.5,
                        px: 3,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          backgroundColor: 'rgba(34, 197, 94, 0.1)',
                          borderColor: 'rgba(34, 197, 94, 0.5)',
                          transform: 'translateY(-1px)'
                        },
                        transition: 'all 0.2s ease-in-out'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: '#22c55e',
                            boxShadow: '0 0 6px rgba(34, 197, 94, 0.4)'
                          }}
                        />
                        Resuelto
                      </Box>
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            </DialogContent>

            <Box
              sx={{
                background: 'rgba(139, 92, 246, 0.05)',
                borderTop: '1px solid rgba(139, 92, 246, 0.2)',
                p: 3
              }}
            >
              <DialogActions sx={{ p: 0, gap: 2 }}>
                <Button
                  onClick={() => setStatusDialogOpen(false)}
                  variant="outlined"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.8)',
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    px: 3,
                    py: 1,
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: 500,
                    '&:hover': {
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)'
                    }
                  }}
                >
                  Cancelar
                </Button>
              </DialogActions>
            </Box>
          </Dialog>
        </Box>
      )}
    </div>
  )
}

TicketDetails.propTypes = {
  ticket: PropTypes.object.isRequired,
  onBack: PropTypes.func.isRequired,
  onTicketUpdate: PropTypes.func.isRequired
}

export default TicketDetails
