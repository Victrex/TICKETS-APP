import { useState, useEffect } from 'react'
import { Box, TextField, Typography } from '@mui/material'
import PropTypes from 'prop-types'
import dayjs from 'dayjs'

const defaultStart = dayjs().startOf('month').format('YYYY-MM-DD')
const defaultEnd = dayjs().format('YYYY-MM-DD')

export const ReportFilters = ({ value, onChange }) => {
  const [local, setLocal] = useState(
    value || {
      mode: 'detail',
      startDate: defaultStart,
      endDate: defaultEnd,
      statusIds: [],
      categoryIds: []
    }
  )

  // Al montar (si el padre no pasó value) propagar inmediatamente los valores por defecto
  useEffect(() => {
    if (!value) {
      onChange && onChange(local)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleField = (field, val) => {
    const updated = { ...local, [field]: val }
    setLocal(updated)
    onChange && onChange(updated)
  }

  // (Opcional) toggleArrayValue eliminado al no usarse en modo detalle fijo

  // Forzar modo detail si viene algo distinto
  useEffect(() => {
    if (local.mode !== 'detail') {
      handleField('mode', 'detail')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [local.mode])

  return (
    <Box display="flex" flexWrap="wrap" gap={2}>
      {/* Modo fijo: Detalle */}
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
          Modo
        </Typography>
        <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 500 }}>
          Detalle
        </Typography>
      </Box>
      <Box>
        <TextField
          type="date"
          size="small"
          label="Desde"
          value={local.startDate}
          onChange={(e) => handleField('startDate', e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      </Box>
      <Box>
        <TextField
          type="date"
          size="small"
          label="Hasta"
          value={local.endDate}
          onChange={(e) => handleField('endDate', e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      </Box>
      {/* <Box>
        <Typography variant="caption" color="text.secondary">
          Status
        </Typography>
        <FormGroup row>
          {statusOptions.map((s) => (
            <FormControlLabel
              key={s.id}
              control={
                <Checkbox
                  size="small"
                  checked={local.statusIds.includes(s.id)}
                  onChange={() => toggleArrayValue('statusIds', s.id)}
                />
              }
              label={s.name}
            />
          ))}
        </FormGroup>
      </Box> */}
      {/* <Box>
        <Typography variant="caption" color="text.secondary">
          Categorías
        </Typography>
        <FormGroup row>
          {categoryOptions.map((c) => (
            <FormControlLabel
              key={c.id}
              control={
                <Checkbox
                  size="small"
                  checked={local.categoryIds.includes(c.id)}
                  onChange={() => toggleArrayValue('categoryIds', c.id)}
                />
              }
              label={c.name}
            />
          ))}
        </FormGroup>
      </Box> */}
      {/* Opción de incluir tickets sin progreso eliminada en modo detalle permanente */}
    </Box>
  )
}

export default ReportFilters

ReportFilters.propTypes = {
  value: PropTypes.object,
  onChange: PropTypes.func
}
