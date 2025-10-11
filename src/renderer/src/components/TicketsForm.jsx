import { useContext, useEffect, useState, memo, useCallback } from 'react'
import PropTypes from 'prop-types'
import { Form, Formik } from 'formik'
import {
  Drawer,
  Typography,
  Box,
  Switch,
  TextField,
  MenuItem,
  IconButton,
  InputAdornment
} from '@mui/material'
import ClearIcon from '@mui/icons-material/Clear'
import GradientButton from '../utils/CustomButton'
import { AppContext } from '../context/AppContext'
import { textFieldProps } from '../utils/componentsConfig/texfFieldProps'
import RichTextEditor from './RichTextEditor'

// TextField memoizado (evita re-render si props no cambian)
const MemoTextField = memo((props) => <TextField {...props} />)
MemoTextField.displayName = 'MemoTextField'

// Editor memoizado separado
const DescriptionField = memo(({ value, onChange, isMeeting }) => (
  <RichTextEditor
    label={isMeeting ? 'Descripción (Opcional)' : 'Descripción'}
    value={value}
    onChange={onChange}
    placeholder={isMeeting ? 'Descripción de la reunión (opcional)...' : 'Describe el ticket...'}
    minHeight={140}
    maxHeight={260}
    debounceMs={160}
  />
))
DescriptionField.displayName = 'DescriptionField'
DescriptionField.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  isMeeting: PropTypes.bool
}

const TicketsForm = ({ open, setOpen, isHistorical = false, onTicketCreated }) => {
  const [statusList, setStatusList] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isMeeting, setIsMeeting] = useState(false)
  const [categories, setCategories] = useState([])
  const [historicalDate, setHistoricalDate] = useState('')
  const { setPriorityQueue, setTickets } = useContext(AppContext)

  useEffect(() => {
    const fetchData = async () => {
      const status = await window.api.getStatusList()
      const cats = await window.api.getCategories()
      setStatusList(status)
      setCategories(cats)
    }
    fetchData()
  }, [])

  // Sanitiza HTML (quita <img> y devuelve texto plano)
  const extractPlainText = useCallback((html) => {
    if (!html) return ''
    let clean = html.replace(/<img[^>]*>/gi, '')
    const temp = document.createElement('div')
    temp.innerHTML = clean
    const text = (temp.textContent || temp.innerText || '').replace(/\s+/g, ' ').trim()
    return text
  }, [])

  const handleFormSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      setIsSubmitting(true)
      let payload = {}
      // Determinar título dinámico si es reunión
      const selectedCategory = categories.find((c) => String(c.id) === String(values.category))
      const categoryNameForTitle = selectedCategory?.name || 'Sin Categoría'

      if (values.isMeeting) {
        payload = {
          title: categoryNameForTitle,
          description: values.description,
          ticket: null,
          status: 3, // reuniones se marcan como Hecho al crearse
          priority: 1,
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
          status: isHistorical ? 3 : parseInt(values.status, 10),
          priority: parseInt(values.priority, 10),
          time_estimate: parseFloat(values.time_estimate) || null,
          time_recorded: parseFloat(values.time_estimate) || null,
          category: values.category || null,
          is_meeting: 0
        }
      }

      // Validar tiempo estimado requerido para reuniones, tickets históricos o estados Hecho / Cancelado
      const needsTime =
        values.isMeeting || isHistorical || values.status === '3' || values.status === '5'
      if (needsTime && !values.time_estimate) {
        console.warn('Tiempo estimado requerido para este tipo de ticket.')
        setIsSubmitting(false)
        setSubmitting(false)
        return
      }

      // Validar fecha requerida para tickets históricos
      if (isHistorical && !historicalDate) {
        console.warn('Debe seleccionar una fecha para el ticket histórico.')
        setIsSubmitting(false)
        setSubmitting(false)
        return
      }

      try {
        // Si es histórico, agregar la fecha personalizada al payload con formato completo
        if (isHistorical && historicalDate) {
          payload.created_at = `${historicalDate} 00:00:00`
        }


        const response = await window.api.createTicket(payload)

        if (payload.status === 1 || payload.status === 2) {
          try {
            await window.api.addToQueue(response.id)
            const queue = await window.api.getPriorityQueue()
            const tickets = await window.api.getTicketsWithProgress()
            setTickets(tickets)
            setPriorityQueue(queue)
          } catch (qErr) {
            console.error('Error gestionando cola prioridades:', qErr)
          }
        }
        // Crear progreso automático si: reunión o estado Hecho
        if (payload.is_meeting === 1 || payload.status === 3 || payload.status === 5) {
          try {
            const plain = extractPlainText(payload.description) || 'Progreso inicial'
            const hours = parseFloat(values.time_estimate) || 0
            // Construir time_recorded HH:MM:SS si hay horas decimales
            const whole = Math.floor(hours)
            const minutes = Math.round((hours - whole) * 60)
            const categoryId = payload.category || values.category || null

            const progressPayload = {
              ticket_id: response.id,
              progress_description: plain,
              hours_worked: hours,
              time_recorded: `${whole.toString().padStart(2, '0')}:${minutes
                .toString()
                .padStart(2, '0')}:00`,
              category: categoryId,
              percentage_completed: 100,
              ...(isHistorical && historicalDate
                ? { progress_date: `${historicalDate} 00:00:00` }
                : {})
            }


            await window.api.addTicketProgress(progressPayload)

          } catch (pErr) {
            console.error('Error creando progreso automático:', pErr)
          }
        }
        // Refrescar lista completa de tickets (incluye progreso más reciente)
        try {
          const updatedTickets = await window.api.getTicketsWithProgress()
          setTickets(updatedTickets)
        } catch (tErr) {
          console.error('Error refrescando lista de tickets:', tErr)
        }

        // Llamar callback si fue proporcionado (para reportes históricos)
        if (onTicketCreated) {
          await onTicketCreated()
        }

        resetForm()
        setHistoricalDate('')
        setOpen(false)
      } catch (err) {
        console.error('Error creando ticket:', err)
      }
    } catch (err) {
      console.error('Error submitting form:', err)
    } finally {
      setIsSubmitting(false)
      setSubmitting(false)
    }
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={() => {
        setHistoricalDate('')
        setOpen(false)
      }}
      PaperProps={{
        sx: {
          backgroundColor: '#282C34 !important',
          color: 'white',
          textAlign: 'center',
          fontFamily: 'Poppins, sans-serif',
          marginTop: '32px',
          paddingTop: '16px',
          '--Paper-overlay': '#282C34 !important',
          display: 'flex',
          flexDirection: 'column'
        }
      }}
    >
      <Typography variant="h6" component="h2" gutterBottom>
        {isHistorical ? 'Crear Ticket Histórico' : 'Crear Ticket'}
      </Typography>
      <Formik
        validateOnChange={false}
        validateOnBlur={false}
        initialValues={{
          title: '',
          description: '',
          status: isHistorical ? '3' : '1',
          ticket: '',
          time_estimate: '',
          priority: '1',
          isMeeting: isMeeting,
          category: ''
        }}
        enableReinitialize={false}
        onSubmit={handleFormSubmit}
      >
        {({ handleChange, values, setFieldValue, isSubmitting: formikSubmitting }) => {
          const setDescription = (html) => {
            setFieldValue('description', html, false)
          }
          return (
            <Form
              style={{
                width: '300px',
                padding: '16px',
                paddingRight: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                overflowY: 'auto',
                maxHeight: 'calc(100vh - 120px)',
                scrollbarWidth: 'thin',
                scrollbarColor: '#555 #222'
              }}
              className="ticket-form-scroll"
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
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Typography sx={{ mr: 1 }}>No</Typography>
                  <Switch
                    checked={values.isMeeting}
                    onChange={(e) => {
                      setIsMeeting(e.target.checked)
                      setFieldValue('isMeeting', e.target.checked, false)
                    }}
                    color="primary"
                    name="isMeeting"
                    inputProps={{ 'aria-label': '¿Es reunión?' }}
                  />
                  <Typography sx={{ ml: 1 }}>Sí</Typography>
                </div>
              </Box>
              {!values.isMeeting && (
                <>
                  <MemoTextField
                    label="Título"
                    variant="outlined"
                    type="text"
                    onChange={handleChange}
                    value={values.title}
                    name="title"
                    {...textFieldProps}
                  />
                  <MemoTextField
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
              <DescriptionField
                value={values.description}
                onChange={setDescription}
                isMeeting={values.isMeeting}
              />
              {isHistorical && (
                <MemoTextField
                  label="Fecha del Ticket"
                  variant="outlined"
                  type="date"
                  onChange={(e) => setHistoricalDate(e.target.value)}
                  value={historicalDate}
                  name="historicalDate"
                  {...textFieldProps}
                  InputLabelProps={{
                    shrink: true
                  }}
                  inputProps={{
                    max: new Date().toISOString().split('T')[0]
                  }}
                />
              )}

              <MemoTextField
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
                  .filter((e) => e.is_meeting === (values.isMeeting ? 1 : 0))
                  .map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.name}
                    </MenuItem>
                  ))}
              </MemoTextField>

              {!values.isMeeting && !isHistorical && (
                <>
                  <MemoTextField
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
                  </MemoTextField>
                  <MemoTextField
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
                  </MemoTextField>
                </>
              )}
              {(values.isMeeting || values.status === 3 || values.status === 5) && (
                <MemoTextField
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
                          <IconButton
                            onClick={() => setFieldValue('time_estimate', '', false)}
                            size="small"
                          >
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
          )
        }}
      </Formik>
    </Drawer>
  )
}

TicketsForm.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  isHistorical: PropTypes.bool,
  onTicketCreated: PropTypes.func
}

export default TicketsForm
