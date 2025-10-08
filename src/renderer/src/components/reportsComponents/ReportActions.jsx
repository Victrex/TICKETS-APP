import { Box, Button, Stack } from '@mui/material'
import PropTypes from 'prop-types'

export const ReportActions = ({ onLoad, onExport, disabledLoad, disabledExport }) => {
  return (
    <Box>
      <Stack direction="row" spacing={2}>
        <Button variant="outlined" size="small" onClick={onLoad} disabled={disabledLoad}>
          Cargar
        </Button>
        <Button variant="contained" size="small" onClick={onExport} disabled={disabledExport}>
          Exportar Excel
        </Button>
      </Stack>
    </Box>
  )
}

ReportActions.propTypes = {
  onLoad: PropTypes.func,
  onExport: PropTypes.func,
  disabledLoad: PropTypes.bool,
  disabledExport: PropTypes.bool
}

export default ReportActions
