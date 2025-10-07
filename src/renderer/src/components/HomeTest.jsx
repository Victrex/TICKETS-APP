import { useState } from 'react'
import { Box, Typography, Button, Paper } from '@mui/material'
import HomeHeader from './HomeHeader'
import TicketsForm from './TicketsForm'
import TicketManagerTest from './TicketManagerTest'

const HomeTest = () => {
  const [open, setOpen] = useState(false)

  return (
    <Box sx={{ p: 3 }}>
      <HomeHeader setIsTicketForm={setOpen} />
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom color="primary">
          Home Component Test con TicketManager
        </Typography>
        <Typography variant="body1" paragraph>
          Ahora probando con el TicketManager de prueba.
        </Typography>
      </Paper>
      <TicketManagerTest />
      <TicketsForm open={open} setOpen={setOpen} />
    </Box>
  )
}

export default HomeTest
