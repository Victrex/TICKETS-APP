import { useEffect, useContext, useCallback } from 'react'
import PriorityQueue from './PriorityQueue'
import TicketProgress from './TicketProgress'
import AllTickets from './AllTickets'
import PendingTickets from './PendingTickets'
import TicketDetails from './TicketDetails'
import { Box, Tabs, Tab, Paper, Typography, useTheme, useMediaQuery } from '@mui/material'
import { styled } from '@mui/material/styles'
import {
  Queue as QueueIcon,
  Assignment as TicketIcon,
  PendingActions as PendingIcon,
  TrendingUp as ProgressIcon
} from '@mui/icons-material'
import { AppContext } from '../context/AppContext'

const TicketManager = () => {
  const { isPanelMode } = useContext(AppContext)
  const {
    activeTab,
    setActiveTab,
    tickets,
    setTickets,
    priorityQueue,
    setPriorityQueue,
    loading,
    setLoading,
    selectedTicket,
    setSelectedTicket,
    showDetails,
    setShowDetails,
    isZenMode
  } = useContext(AppContext)

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  // Cargar datos iniciales
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [ticketsData, queueData] = await Promise.all([
        window.api.getTicketsWithProgress(),
        window.api.getPriorityQueue()
      ])
      setTickets(ticketsData)
      setPriorityQueue(queueData)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }, [setLoading, setTickets, setPriorityQueue])

  useEffect(() => {
    loadData()
  }, [setTickets, setPriorityQueue, setLoading, loadData])

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue)
  }

  const refreshData = () => {
    loadData()
  }

  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket)
    setShowDetails(true)
  }

  const handleBackToList = () => {
    setShowDetails(false)
    setSelectedTicket(null)
  }

  const handleTicketUpdate = async () => {
    await loadData()
    // Actualizar el selectedTicket con los datos más recientes
    if (selectedTicket) {
      const updatedTickets = await window.api.getTicketsWithProgress()
      const updatedTicket = updatedTickets.find((t) => t.id === selectedTicket.id)
      if (updatedTicket) {
        setSelectedTicket(updatedTicket)
      }
    }
  }

  const containerStyle = {
    height: isPanelMode ? 'calc(100vh - 130px)' : 'calc(100vh - 120px)',
    display: 'flex',
    flexDirection: 'column',
    padding: isPanelMode ? '8px' : '16px',
    background: '#16191D',
    marginTop: isZenMode ? '0' : '32px',
    position: isZenMode ? 'fixed' : 'relative',
    top: isZenMode ? 0 : 'auto',
    left: isZenMode ? 0 : 'auto',
    right: isZenMode ? 0 : 'auto',
    bottom: isZenMode ? 0 : 'auto',
    zIndex: isZenMode ? 1000 : 'auto'
  }

  // ================= Custom Styled Tabs & Tab =================
  const StyledTabs = styled((props) => (
    <Tabs {...props} TabIndicatorProps={{ children: <span className="MuiTabs-indicatorSpan" /> }} />
  ))(({ theme }) => ({
    minHeight: isPanelMode ? 40 : 48,
    '& .MuiTabs-flexContainer': {
      gap: isPanelMode ? theme.spacing(1) : theme.spacing(1.5),
      position: 'relative'
    },
    '& .MuiTabs-indicator': {
      display: 'flex',
      justifyContent: 'center',
      backgroundColor: 'transparent',
      height: 4
    },
    '& .MuiTabs-indicatorSpan': {
      width: '100%',
      borderRadius: 4,
      background: 'linear-gradient(90deg,#3b82f6,#6366f1,#10b981)',
      boxShadow: '0 0 10px 2px rgba(99,102,241,0.25)'
    }
  }))

  const StyledTab = styled((props) => <Tab disableRipple {...props} />)(({ theme }) => ({
    textTransform: 'none',
    fontWeight: 500,
    fontSize: isPanelMode ? '0.7rem' : '0.8rem',
    color: 'rgba(255,255,255,0.55)',
    minHeight: isPanelMode ? 40 : 48,
    padding: isPanelMode ? '6px 10px' : '10px 16px',
    borderRadius: 10,
    position: 'relative',
    transition: 'all .35s ease',
    overflow: 'hidden',
    letterSpacing: '.5px',
    backdropFilter: 'blur(6px)',
    background: 'linear-gradient(145deg,rgba(40,44,52,0.55),rgba(22,25,29,0.35))',
    border: '1px solid rgba(255,255,255,0.08)',
    boxShadow: 'inset 0 0 0 0 rgba(99,102,241,0.35)',
    '&:hover': {
      color: '#fff',
      boxShadow: 'inset 0 0 0 1px rgba(99,102,241,0.6),0 4px 18px -4px rgba(0,0,0,0.5)',
      borderColor: 'rgba(99,102,241,0.5)'
    },
    '&.Mui-selected': {
      color: '#fff',
      background:
        'linear-gradient(160deg, rgba(59,130,246,0.25), rgba(99,102,241,0.3), rgba(16,185,129,0.28))',
      borderColor: 'rgba(99,102,241,0.6)',
      boxShadow: '0 4px 20px -2px rgba(99,102,241,0.35), 0 0 0 1px rgba(99,102,241,0.4)'
    },
    '& .MuiTab-iconWrapper': {
      marginRight: theme.spacing(1),
      transition: 'transform .4s ease'
    },
    '&:hover .MuiTab-iconWrapper': {
      transform: 'translateY(-2px)'
    },
    '&.Mui-selected .MuiTab-iconWrapper': {
      filter: 'drop-shadow(0 0 4px rgba(99,102,241,0.55))'
    }
  }))

  const tabPanelStyle = {
    flex: 1,
    overflow: 'hidden',
    paddingTop: '8px'
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="200px">
        <Typography>Cargando tickets...</Typography>
      </Box>
    )
  }

  // Si se está mostrando la vista de detalles
  if (showDetails && selectedTicket) {
    return (
      <Box sx={containerStyle}>
        <TicketDetails
          ticket={selectedTicket}
          onBack={handleBackToList}
          onTicketUpdate={handleTicketUpdate}
        />
      </Box>
    )
  }

  // Vista para modo panel (más compacta)
  if (isPanelMode) {
    return (
      <Box sx={containerStyle}>
        <Paper
          elevation={0}
          sx={{
            bgcolor: 'transparent',
            p: 0.5,
            borderRadius: 3,
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'linear-gradient(145deg,rgba(40,44,52,0.8),rgba(18,20,23,0.85))',
            boxShadow: '0 4px 24px -8px rgba(0,0,0,0.6)'
          }}
        >
          <StyledTabs value={activeTab} onChange={handleTabChange} variant="fullWidth">
            <StyledTab icon={<QueueIcon fontSize="small" />} label="Cola" iconPosition="start" />
            <StyledTab
              icon={<PendingIcon fontSize="small" />}
              label="Pendientes"
              iconPosition="start"
            />
          </StyledTabs>
        </Paper>

        <Box sx={tabPanelStyle}>
          {activeTab === 0 && (
            <PriorityQueue
              queue={priorityQueue}
              tickets={tickets}
              onRefresh={refreshData}
              isCompact={true}
              onViewTicket={handleViewTicket}
            />
          )}
          {activeTab === 1 && (
            <PendingTickets
              tickets={tickets.filter((t) => t.status === 1)} // Solo tickets pendientes
              onRefresh={refreshData}
              onViewTicket={handleViewTicket}
              onAddToQueue={async (ticketId) => {
                try {
                  // Primero actualizar el status del ticket a pendiente (status = 1)
                  await window.api.updateTicketById(ticketId, { status: 1 })

                  // Luego agregarlo a la cola de prioridades
                  await window.api.addToQueue(ticketId)

                  // Refrescar los datos para mostrar los cambios
                  refreshData()
                } catch (error) {
                  console.error('Error adding ticket to queue:', error)
                }
              }}
            />
          )}
        </Box>
      </Box>
    )
  }

  // Vista para modo normal (completa)
  return (
    <Box sx={containerStyle}>
      <Paper
        elevation={0}
        sx={{
          bgcolor: 'transparent',
          p: 0.75,
          mb: 1,
          borderRadius: 3,
          border: '1px solid rgba(255,255,255,0.07)',
          background: 'linear-gradient(160deg,rgba(35,39,47,0.85),rgba(22,25,29,0.92))',
          boxShadow: '0 6px 28px -10px rgba(0,0,0,0.65)'
        }}
      >
        <StyledTabs
          value={activeTab}
          onChange={handleTabChange}
          variant={isMobile ? 'fullWidth' : 'standard'}
        >
          <StyledTab icon={<QueueIcon />} label="Cola de Prioridades" iconPosition="start" />
          <StyledTab icon={<TicketIcon />} label="Todos los Tickets" iconPosition="start" />
          <StyledTab icon={<ProgressIcon />} label="Seguimiento" iconPosition="start" />
        </StyledTabs>
      </Paper>

      <Box sx={tabPanelStyle}>
        {activeTab === 0 && (
          <PriorityQueue
            queue={priorityQueue}
            onUpdateTickets={async (updatedQueue) => {
              try {
                // Actualizar estado local inmediatamente para UI responsiva
                setPriorityQueue(updatedQueue)

                // Persistir en la base de datos
                await window.api.updateQueueOrder(
                  updatedQueue.map((ticket, index) => ({
                    ticket_id: ticket.id,
                    queue_position: index + 1
                  }))
                )
              } catch (error) {
                console.error('Error updating queue order:', error)
                // En caso de error, recargar desde la BD
                refreshData()
              }
            }}
            onDeleteTicket={async (ticketId) => {
              try {
                await window.api.deleteTicketById(ticketId)
                refreshData()
              } catch (error) {
                console.error('Error deleting ticket:', error)
              }
            }}
            onViewTicket={handleViewTicket}
            onRefresh={refreshData}
          />
        )}
        {activeTab === 1 && (
          <AllTickets
            tickets={tickets}
            onRefresh={refreshData}
            onAddToQueue={async (ticketId) => {
              try {
                // Primero actualizar el status del ticket a pendiente (status = 1)
                await window.api.updateTicketById(ticketId, { status: 1 })

                // Luego agregarlo a la cola de prioridades
                await window.api.addToQueue(ticketId)

                // Refrescar los datos para mostrar los cambios
                refreshData()
              } catch (error) {
                console.error('Error adding ticket to queue:', error)
              }
            }}
          />
        )}
        {activeTab === 2 && (
          <TicketProgress tickets={tickets} onRefresh={refreshData} isCompact={false} />
        )}
      </Box>
    </Box>
  )
}

export default TicketManager
