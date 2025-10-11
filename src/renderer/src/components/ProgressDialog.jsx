import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Select,
  MenuItem,
  Typography,
  Box,
  Stack
} from '@mui/material'
import PropTypes from 'prop-types'

const ProgressDialog = ({
  open,
  onClose,
  isEditing,
  ticketId,
  category,
  setCategory,
  description,
  setDescription,
  hours,
  setHours,
  progressDate,
  setProgressDate,
  categories,
  onSubmit
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: '16px',
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(59, 130, 246, 0.1)',
          overflow: 'hidden'
        }
      }}
      BackdropProps={{
        sx: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)'
        }
      }}
    >
      <Box
        sx={{
          background:
            'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
          borderBottom: '1px solid rgba(59, 130, 246, 0.2)',
          p: 2
        }}
      >
        <DialogTitle
          sx={{
            color: 'rgba(255, 255, 255, 0.95)',
            fontWeight: 700,
            fontSize: '1.25rem',
            p: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              boxShadow: '0 0 8px rgba(59, 130, 246, 0.5)'
            }}
          />
          {isEditing ? 'Editar Progreso' : 'Agregar Progreso'} - Ticket #{ticketId}
        </DialogTitle>
      </Box>

      <DialogContent sx={{ p: 3, pt: 3, bgcolor: 'rgba(59, 130, 246, 0.05)' }}>
        <Stack spacing={3}>
          {/* Categoría del progreso */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 600,
                mb: 1.5,
                fontSize: '0.875rem'
              }}
            >
              Categoría del progreso
            </Typography>
            <Select
              fullWidth
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              sx={{
                '& .MuiSelect-select': {
                  color: 'rgba(255, 255, 255, 0.9)',
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '8px',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.04)'
                  }
                }
              }}
            >
              <MenuItem value={0} disabled>
                Seleccione categoría
              </MenuItem>
              {categories?.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
          </Box>

          {/* Fecha del progreso */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 600,
                mb: 1.5,
                fontSize: '0.875rem'
              }}
            >
              Fecha del progreso
            </Typography>
            <TextField
              fullWidth
              type="date"
              value={progressDate || new Date().toISOString().split('T')[0]}
              onChange={(e) => setProgressDate(e.target.value)}
              InputLabelProps={{
                shrink: true
              }}
              inputProps={{
                max: new Date().toISOString().split('T')[0]
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: 'rgba(255, 255, 255, 0.9)',
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '8px',
                  '& fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.2)',
                    borderWidth: '1px'
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.4)'
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.6)',
                    borderWidth: '2px'
                  },
                  '& .MuiInputBase-input': {
                    py: 1.5
                  }
                }
              }}
            />
          </Box>

          {/* Descripción del progreso */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 600,
                mb: 1.5,
                fontSize: '0.875rem'
              }}
            >
              Descripción del progreso
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe el progreso realizado..."
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: 'rgba(255, 255, 255, 0.9)',
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '8px',
                  '& fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.2)',
                    borderWidth: '1px'
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.4)'
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.6)',
                    borderWidth: '2px'
                  },
                  '& .MuiInputBase-input': {
                    '&::placeholder': {
                      color: 'rgba(255, 255, 255, 0.5)',
                      opacity: 1
                    }
                  }
                }
              }}
            />
          </Box>

          {/* Horas trabajadas */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 600,
                mb: 1.5,
                fontSize: '0.875rem'
              }}
            >
              Horas trabajadas
            </Typography>
            <TextField
              fullWidth
              type="number"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="0.0"
              variant="outlined"
              inputProps={{ min: 0, step: 0.5 }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: 'rgba(255, 255, 255, 0.9)',
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '8px',
                  '& fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.2)',
                    borderWidth: '1px'
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.4)'
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'rgba(59, 130, 246, 0.6)',
                    borderWidth: '2px'
                  },
                  '& .MuiInputBase-input': {
                    py: 1.5,
                    '&::placeholder': {
                      color: 'rgba(255, 255, 255, 0.5)',
                      opacity: 1
                    }
                  }
                }
              }}
            />
          </Box>
        </Stack>
      </DialogContent>

      <Box
        sx={{
          background: 'rgba(59, 130, 246, 0.05)',
          borderTop: '1px solid rgba(59, 130, 246, 0.2)',
          p: 3
        }}
      >
        <DialogActions sx={{ p: 0, gap: 2 }}>
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              color: 'rgba(255, 255, 255, 0.8)',
              borderColor: 'rgba(255, 255, 255, 0.3)',
              px: 3,
              py: 1,
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 500,
              '&:hover': {
                borderColor: 'rgba(255, 255, 255, 0.5)',
                backgroundColor: 'rgba(255, 255, 255, 0.05)'
              }
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={onSubmit}
            variant="contained"
            disabled={!description.trim() || !hours || category === 0}
            sx={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              color: 'white',
              px: 4,
              py: 1,
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%)',
                boxShadow: '0 6px 16px rgba(59, 130, 246, 0.4)',
                transform: 'translateY(-1px)'
              },
              '&:disabled': {
                background: 'rgba(59, 130, 246, 0.3)',
                color: 'rgba(255, 255, 255, 0.5)',
                boxShadow: 'none'
              },
              transition: 'all 0.2s ease-in-out'
            }}
          >
            {isEditing ? 'Actualizar Progreso' : 'Agregar Progreso'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

ProgressDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  isEditing: PropTypes.bool.isRequired,
  ticketId: PropTypes.number.isRequired,
  category: PropTypes.number.isRequired,
  setCategory: PropTypes.func.isRequired,
  description: PropTypes.string.isRequired,
  setDescription: PropTypes.func.isRequired,
  hours: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  setHours: PropTypes.func.isRequired,
  progressDate: PropTypes.string.isRequired,
  setProgressDate: PropTypes.func.isRequired,
  categories: PropTypes.array,
  onSubmit: PropTypes.func.isRequired
}

export default ProgressDialog
