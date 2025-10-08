import { DataGrid } from '@mui/x-data-grid'
import { Box, Typography } from '@mui/material'
import PropTypes from 'prop-types'

export const ReportPreviewTable = ({ rows, columns, height = 400 }) => {
  if (!rows.length) {
    return (
      <Box p={2}>
        <Typography variant="body2" color="text.secondary">
          Sin datos para mostrar.
        </Typography>
      </Box>
    )
  }
  const gridCols = columns.map((c) => ({ field: c.field, headerName: c.headerName, flex: 1 }))
  return (
    <Box sx={{ height }}>
      <DataGrid
        rows={rows.map((r, idx) => ({ id: r.id || idx, ...r }))}
        columns={gridCols}
        disableSelectionOnClick
        density="compact"
        pageSizeOptions={[25, 50, 100]}
        initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
      />
    </Box>
  )
}

ReportPreviewTable.propTypes = {
  rows: PropTypes.array.isRequired,
  columns: PropTypes.array.isRequired,
  height: PropTypes.number
}

export default ReportPreviewTable
