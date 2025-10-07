import { useState } from 'react'
import { Box, Tabs, Tab, Paper, Typography } from '@mui/material'
import {
  Queue as QueueIcon,
  Assignment as TicketIcon,
  TrendingUp as ProgressIcon
} from '@mui/icons-material'

const TicketManagerTest = () => {
  const [activeTab, setActiveTab] = useState(0)

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue)
  }

  const containerStyle = {
    height: 'calc(100vh - 200px)',
    display: 'flex',
    flexDirection: 'column',
    padding: '16px',
    background: 'transparent'
  }

  const tabsStyle = {
    borderBottom: 1 + 'px solid #ccc',
    color: 'text.primary',
    borderColor: 'divider',
    minHeight: '48px',
    '& .MuiTab-root': {
      fontSize: '0.9rem',
      minHeight: '48px',
      padding: '12px 16px'
    }
  }

  const tabPanelStyle = {
    flex: 1,
    overflow: 'hidden',
    paddingTop: '8px'
  }

  return (
    <Box sx={containerStyle}>
      <Paper elevation={1} sx={{ bgcolor: 'paper.background' }}>
        <Tabs value={activeTab} onChange={handleTabChange} variant="standard" sx={tabsStyle}>
          <Tab icon={<QueueIcon />} label="Cola de Prioridades" iconPosition="start" />
          <Tab icon={<TicketIcon />} label="Todos los Tickets" iconPosition="start" />
          <Tab icon={<ProgressIcon />} label="Seguimiento" iconPosition="start" />
        </Tabs>
      </Paper>

      <Box sx={tabPanelStyle}>
        {activeTab === 0 && (
          <Paper sx={{ p: 3, mt: 2 }}>
            <Typography variant="h6" color="primary">
              Cola de Prioridades
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Esta sería la cola de prioridades con las tarjetas rectangulares modernas.
            </Typography>
          </Paper>
        )}
        {activeTab === 1 && (
          <Paper sx={{ p: 3, mt: 2 }}>
            <Typography variant="h6" color="primary">
              Todos los Tickets
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Aquí se mostrarían todos los tickets disponibles.
            </Typography>
          </Paper>
        )}
        {activeTab === 2 && (
          <Paper sx={{ p: 3, mt: 2 }}>
            <Typography variant="h6" color="primary">
              Seguimiento
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Panel de seguimiento de progreso de tickets.
            </Typography>
          </Paper>
        )}
      </Box>
    </Box>
  )
}

export default TicketManagerTest
