import { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  LinearProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  Slider,
  FormControl,
  InputLabel,
  OutlinedInput,
  InputAdornment
} from '@mui/material'
import {
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AccessTime as TimeIcon
} from '@mui/icons-material'

const TicketProgress = ({ tickets, onRefresh, isCompact }) => {
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [progressDialog, setProgressDialog] = useState(false)
  const [progressList, setProgressList] = useState([])
  const [newProgress, setNewProgress] = useState({
    description: '',
    hoursWorked: 0,
    percentageCompleted: 0
  })

  const activeTickets = tickets.filter(ticket => ticket.status === 2) // En progreso

  const handleOpenProgress = async (ticket) => {
    setSelectedTicket(ticket)
    try {
      const progress = await window.api.getTicketProgress(ticket.id)
      setProgressList(progress)
    } catch (error) {
      console.error('Error loading progress:', error)
      setProgressList([])
    }
  }

  const handleAddProgress = async () => {
    if (!selectedTicket || !newProgress.description.trim()) return

    try {
      await window.api.addProgress(selectedTicket.id, newProgress)
      
      // Recargar la lista de progreso
      const updatedProgress = await window.api.getTicketProgress(selectedTicket.id)
      setProgressList(updatedProgress)
      
      // Limpiar el formulario
      setNewProgress({
        description: '',
        hoursWorked: 0,
        percentageCompleted: 0
      })
      
      // Actualizar la lista principal
      onRefresh()
    } catch (error) {
      console.error('Error adding progress:', error)
    }
  }

  const handleDeleteProgress = async (progressId) => {
    try {
      await window.api.deleteProgress(progressId)
      const updatedProgress = await window.api.getTicketProgress(selectedTicket.id)
      setProgressList(updatedProgress)
      onRefresh()
    } catch (error) {
      console.error('Error deleting progress:', error)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      1: 'default',
      2: 'primary',
      3: 'success',
      4: 'warning',
      5: 'error'
    }
    return colors[status] || 'default'
  }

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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTotalHours = (ticket) => {
    return progressList
      .filter(p => p.ticket_id === ticket.id)
      .reduce((total, p) => total + (p.hours_worked || 0), 0)
  }

  if (activeTickets.length === 0) {
    return (
      <Box>
        <Typography variant={isCompact ? "subtitle2" : "h6"} mb={2}>
          Seguimiento de Progreso
        </Typography>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              No hay tickets en progreso para hacer seguimiento.
            </Typography>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant={isCompact ? "subtitle2" : "h6"} mb={2}>
        Seguimiento de Progreso ({activeTickets.length})
      </Typography>

      <Box>
        {activeTickets.map((ticket) => (
          <Accordion key={ticket.id} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box display="flex" alignItems="center" gap={2} width="100%">
                <Box flex={1}>
                  <Typography variant={isCompact ? "body2" : "subtitle2"} fontWeight="bold">
                    {ticket.title}
                  </Typography>
                  <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                    <Chip
                      size="small"
                      label={getStatusText(ticket.status)}
                      color={getStatusColor(ticket.status)}
                      variant="outlined"
                    />
                    {ticket.ticket && (
                      <Chip size="small" label={`#${ticket.ticket}`} variant="filled" />
                    )}
                  </Box>
                </Box>

                {ticket.latest_progress !== null && (
                  <Box minWidth={isCompact ? 60 : 80}>
                    <Typography variant="caption" color="text.secondary">
                      {ticket.latest_progress}%
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={ticket.latest_progress} 
                      sx={{ height: 4, borderRadius: 2 }}
                    />
                  </Box>
                )}
              </Box>
            </AccordionSummary>

            <AccordionDetails>
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle2">Historial de Progreso</Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      handleOpenProgress(ticket)
                      setProgressDialog(true)
                    }}
                  >
                    Agregar Progreso
                  </Button>
                </Box>

                {ticket.total_progress_entries > 0 ? (
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => handleOpenProgress(ticket)}
                  >
                    Ver detalles ({ticket.total_progress_entries} entradas)
                  </Button>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No hay registros de progreso aún.
                  </Typography>
                )}
              </Box>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>

      {/* Dialog para agregar/ver progreso */}
      <Dialog
        open={progressDialog}
        onClose={() => setProgressDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Progreso: {selectedTicket?.title}
        </DialogTitle>
        
        <DialogContent>
          <Grid container spacing={2}>
            {/* Formulario para nuevo progreso */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Agregar Nuevo Progreso
              </Typography>
              
              <TextField
                fullWidth
                label="Descripción del progreso"
                multiline
                rows={3}
                value={newProgress.description}
                onChange={(e) => setNewProgress(prev => ({
                  ...prev,
                  description: e.target.value
                }))}
                margin="normal"
              />
              
              <Box mt={2}>
                <Typography gutterBottom>
                  Porcentaje completado: {newProgress.percentageCompleted}%
                </Typography>
                <Slider
                  value={newProgress.percentageCompleted}
                  onChange={(_, value) => setNewProgress(prev => ({
                    ...prev,
                    percentageCompleted: value
                  }))}
                  step={5}
                  marks
                  min={0}
                  max={100}
                  valueLabelDisplay="auto"
                />
              </Box>

              <FormControl fullWidth margin="normal">
                <InputLabel>Horas trabajadas</InputLabel>
                <OutlinedInput
                  type="number"
                  value={newProgress.hoursWorked}
                  onChange={(e) => setNewProgress(prev => ({
                    ...prev,
                    hoursWorked: parseFloat(e.target.value) || 0
                  }))}
                  startAdornment={<InputAdornment position="start"><TimeIcon /></InputAdornment>}
                  label="Horas trabajadas"
                  inputProps={{ step: 0.5, min: 0 }}
                />
              </FormControl>

              <Button
                variant="contained"
                onClick={handleAddProgress}
                disabled={!newProgress.description.trim()}
                sx={{ mt: 2 }}
              >
                Agregar Progreso
              </Button>
            </Grid>

            {/* Lista de progreso existente */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Historial de Progreso
              </Typography>
              
              {progressList.length > 0 ? (
                <List>
                  {progressList.map((progress) => (
                    <ListItem key={progress.id} divider>
                      <ListItemText
                        primary={progress.progress_description}
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {formatDate(progress.created_at)} - {progress.hours_worked}h trabajadas
                            </Typography>
                            <LinearProgress 
                              variant="determinate" 
                              value={progress.percentage_completed} 
                              sx={{ mt: 1, height: 4, borderRadius: 2 }}
                            />
                            <Typography variant="caption">
                              {progress.percentage_completed}% completado
                            </Typography>
                          </Box>
                        }
                      />
                      <IconButton
                        edge="end"
                        onClick={() => handleDeleteProgress(progress.id)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No hay registros de progreso aún.
                </Typography>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setProgressDialog(false)}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default TicketProgress
