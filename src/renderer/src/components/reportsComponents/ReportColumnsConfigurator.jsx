import { useState, useEffect } from 'react'
import {
  Box,
  TextField,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Chip
} from '@mui/material'
import PropTypes from 'prop-types'

const allowedFieldsSummary = [
  'id',
  'title',
  'ticket',
  'priority',
  'status_name',
  'category_name',
  'time_estimate',
  'time_recorded',
  'total_hours',
  'last_percentage',
  'progress_entries'
]

export const ReportColumnsConfigurator = ({ mode, onColumnsChange, onCustomColumnChange }) => {
  const baseColsSummary = [
    { field: 'id', label: 'ID' },
    { field: 'title', label: 'Título' },
    { field: 'ticket', label: 'Ticket Ref' },
    { field: 'status_name', label: 'Status' },
    { field: 'category_name', label: 'Categoría' },
    { field: 'priority', label: 'Prioridad' },
    { field: 'time_estimate', label: 'Tiempo Est.' },
    { field: 'total_hours', label: 'Horas Totales' },
    { field: 'last_percentage', label: '% Último' },
    { field: 'progress_entries', label: '# Progresos' }
  ]

  const baseColsDetail = [
    { field: 'ticket_id', label: 'Ticket ID' },
    { field: 'title', label: 'Título' },
    { field: 'progress_date', label: 'Fecha Progreso' },
    { field: 'progress_description', label: 'Descripción' },
    { field: 'hours_worked', label: 'Horas' },
    { field: 'percentage_completed', label: '% Progreso' },
    { field: 'category_name', label: 'Categoría' }
  ]

  const initial = mode === 'summary' ? baseColsSummary : baseColsDetail
  const [selected, setSelected] = useState(initial.map((c) => c.field))
  const [customName, setCustomName] = useState('')
  const [customFormula, setCustomFormula] = useState('')
  const [customType, setCustomType] = useState('formula')

  useEffect(() => {
    onColumnsChange && onColumnsChange(selected)
  }, [selected, onColumnsChange])

  useEffect(() => {
    setSelected((mode === 'summary' ? baseColsSummary : baseColsDetail).map((c) => c.field))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  const toggleCol = (field) => {
    setSelected((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    )
  }

  const emitCustom = () => {
    if (!customName) return
    onCustomColumnChange &&
      onCustomColumnChange({ name: customName, type: customType, formula: customFormula })
  }

  const chips = (mode === 'summary' ? baseColsSummary : baseColsDetail).map((c) => (
    <Chip
      key={c.field}
      size="small"
      label={c.label}
      color={selected.includes(c.field) ? 'primary' : 'default'}
      onClick={() => toggleCol(c.field)}
      sx={{ cursor: 'pointer' }}
    />
  ))

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Columnas
        </Typography>
        <Box display="flex" gap={1} flexWrap="wrap">
          {chips}
        </Box>
      </Box>

      {/* <Box>
        <Typography variant="subtitle2" gutterBottom>
          Columna Personalizada
        </Typography>
        <Box display="flex" gap={2} flexWrap="wrap">
          <TextField
            size="small"
            label="Nombre"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
          />
          <RadioGroup row value={customType} onChange={(e) => setCustomType(e.target.value)}>
            <FormControlLabel value="formula" control={<Radio size="small" />} label="Fórmula" />
            <FormControlLabel value="static" control={<Radio size="small" />} label="Texto" />
          </RadioGroup>
          {customType === 'formula' && (
            <TextField
              size="small"
              label="Fórmula (ej: time_estimate - total_hours)"
              fullWidth
              value={customFormula}
              onChange={(e) => setCustomFormula(e.target.value)}
              helperText={`Campos permitidos: ${allowedFieldsSummary.join(', ')}`}
            />
          )}
          {customType === 'static' && (
            <TextField
              size="small"
              label="Valor fijo"
              fullWidth
              value={customFormula}
              onChange={(e) => setCustomFormula(e.target.value)}
            />
          )}
          <Button variant="contained" onClick={emitCustom}>
            Aplicar
          </Button>
        </Box>
      </Box> */}
    </Box>
  )
}

ReportColumnsConfigurator.propTypes = {
  mode: PropTypes.string.isRequired,
  onColumnsChange: PropTypes.func,
  onCustomColumnChange: PropTypes.func
}

export default ReportColumnsConfigurator
