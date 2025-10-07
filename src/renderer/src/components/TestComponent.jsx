import React from 'react'
import { Box, Typography, Button } from '@mui/material'

const TestComponent = () => {
  return (
    <Box 
      sx={{ 
        p: 3, 
        bgcolor: 'background.paper',
        color: 'text.primary',
        minHeight: '200px'
      }}
    >
      <Typography variant="h4" sx={{ mb: 2, color: 'primary.main' }}>
        Test Component
      </Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        Si puedes ver este texto, los componentes básicos funcionan correctamente.
      </Typography>
      <Button variant="contained" color="primary">
        Botón de prueba
      </Button>
    </Box>
  )
}

export default TestComponent
