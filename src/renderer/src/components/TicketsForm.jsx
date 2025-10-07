import {
  Box,
  Drawer,
  IconButton,
  InputAdornment,
  MenuItem,
  Switch,
  TextField,
  Typography
} from '@mui/material'
import { Form, Formik } from 'formik'
import { textFieldProps } from '../utils/componentsConfig/texfFieldProps'
import PropTypes from 'prop-types'
import { useContext, useEffect, useState } from 'react'
import ClearIcon from '@mui/icons-material/Clear'
import GradientButton from '../utils/CustomButton'
import { AppContext } from '../context/AppContext'

const TicketsForm = ({ open, setOpen }) => {
  const [statusList, setStatusList] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isMeeting, setIsMeeting] = useState(false)
  const [categories, setCategories] = useState([])
  const { setPriorityQueue } = useContext(AppContext)

  useEffect(() => {
    const fetchStatusList = async () => {
      const status = await window.api.getStatusList()
      const categories = await window.api.getCategories()
      console.log(categories)
      setStatusList(status)
      setCategories(categories)
    }

    fetchStatusList()
  }, [])

  const handleFormSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      setIsSubmitting(true)
      let payload = {}
      if (isMeeting) {
        payload = {
          title: '',
          description: values.description,
          ticket: null,
          status: 3, // Estado por defecto para reuniones
          priority: 1, // Prioridad media por defecto para reuniones
          time_estimate: parseFloat(values.time_estimate) || null,
          time_recorded: parseFloat(values.time_estimate) || null,
          category: values.category,
          is_meeting: 1
        }
      } else {
        payload = {
          title: values.title,
          description: values.description,
          ticket: values.ticket || null,
          status: parseInt(values.status, 10),
          priority: parseInt(values.priority, 10),
          time_estimate: parseFloat(values.time_estimate) || null,
          time_recorded: parseFloat(values.time_estimate) || null,
          category: values.category || null,
          is_meeting: 0
        }
      }
      try {
        const response = await window.api.createTicket(payload)
        console.log('Ticket creado:', response)
        if (payload.status === 1 || payload.status === 2) {
          try {
            await window.api.addToQueue(response.id)
            const queue = await window.api.getPriorityQueue()
            setPriorityQueue(queue)
          } catch (queueError) {
            console.error('Error gestionando la cola de prioridades:', queueError)
          }
        }
        resetForm()
        setOpen(false)
      } catch (error) {
        console.error('Error creando ticket:', error)
      }
    } catch (error) {
      console.error('Error submitting form:', error)
    } finally {
      setIsSubmitting(false)
      setSubmitting(false)
    }
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={() => setOpen(false)}
      PaperProps={{
        sx: {
          backgroundColor: '#282C34 !important',
          color: 'white',
          textAlign: 'center',
          fontFamily: 'Poppins, sans-serif',
          marginTop: '32px',
          paddingTop: '16px',
          '--Paper-overlay': '#282C34 !important'
        }
      }}
    >
      <Typography variant="h6" component="h2" gutterBottom>
        Crear Ticket
      </Typography>
      <Formik
        initialValues={{
          title: '',
          description: '',
          status: '1',
          ticket: '',
          time_estimate: '',
          priority: '1',
          isMeeting: isMeeting
        }}
        onSubmit={handleFormSubmit}
      >
        {({ handleChange, values, setFieldValue, isSubmitting: formikSubmitting }) => (
          <Form
            style={{
              width: '300px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                justifyContent: 'space-between'
              }}
            >
              <Typography component="div" sx={{ textAlign: 'left', fontWeight: 'bold' }}>
                ¿Es reunión?
              </Typography>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
                <Typography sx={{ mr: 1 }}>No</Typography>
                <Switch
                  checked={values.isMeeting}
                  onChange={(e) => {
                    setIsMeeting(e.target.checked)
                    setFieldValue('isMeeting', e.target.checked)
                  }}
                  color="primary"
                  name="isMeeting"
                  inputProps={{ 'aria-label': '¿Es reunión?' }}
                />
                <Typography sx={{ ml: 1 }}>Sí</Typography>
              </div>
            </Box>
            {!isMeeting && (
              <>
                <TextField
                  id="filled-basic"
                  label="Título"
                  variant="outlined"
                  type="text"
                  onChange={handleChange}
                  value={values.title}
                  name="title"
                  {...textFieldProps}
                />
                <TextField
                  id="filled-basic"
                  label="Ticket"
                  variant="outlined"
                  type="text"
                  onChange={handleChange}
                  value={values.ticket}
                  name="ticket"
                  {...textFieldProps}
                />
              </>
            )}

            <TextField
              label={isMeeting ? 'Descripción (Opcional)' : 'Descripción'}
              multiline
              minRows={4}
              maxRows={8}
              variant="outlined"
              type="text"
              onChange={handleChange}
              value={values.description}
              name="description"
              {...textFieldProps}
            />
            {isMeeting && (
              <TextField
                label="Tiempo Estimado"
                variant="outlined"
                type="text"
                name="time_estimate"
                value={values.time_estimate}
                {...textFieldProps}
                onChange={(e) => {
                  const re = /^\d*\.?\d{0,2}$/
                  if (e.target.value === '' || re.test(e.target.value)) {
                    handleChange(e)
                  }
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment
                      position="end"
                      sx={{ color: 'white', '& p': { color: 'white', fontWeight: 'bold' } }}
                    >
                      horas {values.time_estimate && ' | '}
                      {values.time_estimate && (
                        <IconButton onClick={() => setFieldValue('time_estimate', '')} size="small">
                          <ClearIcon
                            sx={{
                              fontSize: 20,
                              color: 'red',
                              transition: 'color 0.3s',
                              '&:hover': { color: 'darkred' }
                            }}
                          />
                        </IconButton>
                      )}
                    </InputAdornment>
                  )
                }}
              />
            )}
            <TextField
              select
              native="true"
              defaultValue={values.category}
              label="Categoría"
              variant="outlined"
              type="text"
              onChange={handleChange}
              value={values.category}
              name="category"
              {...textFieldProps}
            >
              <MenuItem value="" disabled>
                Seleccionar categoría
              </MenuItem>
              {categories
                .filter((e) => e.is_meeting === (isMeeting ? 1 : 0))
                .map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
            </TextField>
            {!isMeeting && (
              <>
                <TextField
                  select
                  native
                  defaultValue={values.status}
                  value={values.status}
                  onChange={handleChange}
                  label="Estado Inicial"
                  variant="outlined"
                  labelId="status-select-label"
                  name="status"
                  {...textFieldProps}
                  sx={{ textAlign: 'left', ...textFieldProps.sx }}
                >
                  <MenuItem value="" disabled>
                    Seleccionar estado
                  </MenuItem>
                  {statusList.map((status) => (
                    <MenuItem key={status.id} value={status.id}>
                      {status.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Prioridad"
                  select
                  native
                  variant="outlined"
                  type="text"
                  name="priority"
                  defaultValue={values.priority}
                  value={values.priority}
                  {...textFieldProps}
                  onChange={handleChange}
                  sx={{ textAlign: 'left', ...textFieldProps.sx }}
                >
                  <MenuItem value="" disabled>
                    Seleccionar prioridad
                  </MenuItem>
                  {[1, 2, 3, 4, 5].map((priority) => (
                    <MenuItem key={priority} value={priority}>
                      {priority}
                    </MenuItem>
                  ))}
                </TextField>
              </>
            )}

            <GradientButton
              variant="rounded"
              type="submit"
              size="small"
              loading={isSubmitting || formikSubmitting}
              disabled={isSubmitting || formikSubmitting}
            >
              {isSubmitting || formikSubmitting ? 'Creando...' : 'Crear Ticket'}
            </GradientButton>
          </Form>
        )}
      </Formik>
    </Drawer>
  )
}

TicketsForm.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired
}

export default TicketsForm
