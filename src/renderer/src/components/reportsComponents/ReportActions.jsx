import { Box, Button, Stack, FormControlLabel, Switch } from '@mui/material'
import PropTypes from 'prop-types'

export const ReportActions = ({
  onLoad,
  onExport,
  onCreateHistorical,
  disabledLoad,
  disabledExport,
  stickyColumns,
  onStickyToggle
}) => {
  return (
    <Box>
      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
        <Button variant="outlined" size="small" onClick={onLoad} disabled={disabledLoad}>
          Cargar
        </Button>
        <Button variant="contained" size="small" onClick={onExport} disabled={disabledExport}>
          Exportar Excel
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={onCreateHistorical}
          sx={{
            color: '#10b981',
            borderColor: '#10b981',
            '&:hover': {
              borderColor: '#059669',
              backgroundColor: 'rgba(16, 185, 129, 0.08)'
            }
          }}
        >
          Crear Ticket Histórico
        </Button>
        <FormControlLabel
          control={
            <Switch
              checked={stickyColumns}
              onChange={onStickyToggle}
              size="small"
              sx={{
                width: 42,
                height: 22,
                padding: 0,
                '& .MuiSwitch-switchBase': {
                  padding: 0,
                  margin: '2px',
                  color: '#64748b',
                  '&.Mui-checked': {
                    transform: 'translateX(20px)',
                    color: '#3b82f6',
                    '& + .MuiSwitch-track': {
                      backgroundColor: '#1d4ed8',
                      opacity: 0.7,
                      border: 0
                    }
                  }
                },
                '& .MuiSwitch-thumb': {
                  width: 18,
                  height: 18
                },
                '& .MuiSwitch-track': {
                  borderRadius: 11,
                  backgroundColor: '#475569',
                  opacity: 0.5
                }
              }}
            />
          }
          label="Columnas fijas"
          sx={{
            ml: 1,
            gap: 1,
            color: 'rgba(255,255,255,0.85)',
            '& .MuiFormControlLabel-label': {
              fontSize: '0.875rem',
              fontWeight: 500
            }
          }}
        />
      </Stack>
    </Box>
  )
}

ReportActions.propTypes = {
  onLoad: PropTypes.func,
  onExport: PropTypes.func,
  onCreateHistorical: PropTypes.func,
  disabledLoad: PropTypes.bool,
  disabledExport: PropTypes.bool,
  stickyColumns: PropTypes.bool,
  onStickyToggle: PropTypes.func
}

export default ReportActions
