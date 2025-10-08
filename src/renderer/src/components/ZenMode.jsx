import { Box, Button, Typography } from '@mui/material'
import { CircleCheck, CirclePause, CirclePlay } from 'lucide-react'
import { useContext, useEffect, useRef, useState } from 'react'
import propTypes from 'prop-types'
import { DragIndicator } from '@mui/icons-material'
import { AppContext } from '../context/AppContext'

const ZenMode = ({ ticket, isNewProgress = true, progressId }) => {
  const [totalSeconds, setTotalSeconds] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const { setIsZenMode, setTicketProgress } = useContext(AppContext)
  const containerRef = useRef(null)
  const [isLoadingProgress, setIsLoadingProgress] = useState(false)
  // Calcular horas, minutos y segundos a partir del total
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  // Cargar el progreso existente si no es nuevo
  useEffect(() => {
    const loadExistingProgress = async () => {
      if (!isNewProgress && progressId !== null) {
        setIsLoadingProgress(true)
        try {
          const progressData = await window.api.getTicketProgressById(progressId)
          console.log(progressData)
          if (progressData && progressData.time_recorded) {
            // Convertir time_recorded (HH:MM:SS) a segundos totales
            const timeParts = progressData.time_recorded.split(':')
            const progressHours = parseInt(timeParts[0], 10) || 0
            const progressMinutes = parseInt(timeParts[1], 10) || 0
            const progressSeconds = parseInt(timeParts[2], 10) || 0
            const totalProgressSeconds =
              progressHours * 3600 + progressMinutes * 60 + progressSeconds
            setTotalSeconds(totalProgressSeconds)
          }
        } catch (error) {
          console.error('Error loading existing progress:', error)
        } finally {
          setIsLoadingProgress(false)
        }
      }
    }

    loadExistingProgress()
  }, [isNewProgress, progressId])

  useEffect(() => {
    if (isPaused || isLoadingProgress) return

    const timer = setInterval(() => {
      setTotalSeconds((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [isPaused, isLoadingProgress])

  const handleDone = async () => {
    if (isNewProgress) {
      // Redondear totalSeconds a la media hora más cercana
      const hoursFloat = totalSeconds / 3600
      const fullHours = Math.floor(hoursFloat)
      const minutesPart = (hoursFloat - fullHours) * 60

      let roundedHoursWorked
      if (minutesPart === 0) {
        roundedHoursWorked = fullHours
      } else if (minutesPart <= 30) {
        roundedHoursWorked = fullHours + 0.5
      } else {
        roundedHoursWorked = fullHours + 1
      }

      window.api.addTicketProgress({
        ticket_id: ticket.id,
        progress_description: 'Trabajo en progreso',
        hours_worked: roundedHoursWorked,
        time_recorded: `${hours.toString().padStart(2, '0')}:${minutes
          .toString()
          .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
        category: 1,
        percentage_completed: 0
      })
    } else {
      // Al continuar un progreso, totalSeconds ya incluye el tiempo anterior
      // Solo necesitamos convertir totalSeconds a horas y actualizar
      const progressData = await window.api.getTicketProgressById(progressId)

      const hoursFloat = totalSeconds / 3600
      const fullHours = Math.floor(hoursFloat)
      const minutesPart = (hoursFloat - fullHours) * 60

      let roundedHoursWorked
      if (minutesPart === 0) {
        roundedHoursWorked = fullHours
      } else if (minutesPart <= 30) {
        roundedHoursWorked = fullHours + 0.5
      } else {
        roundedHoursWorked = fullHours + 1
      }

      window.api.updateProgress(progressId, {
        ...progressData,
        hoursWorked: roundedHoursWorked,
        timeRecorded: `${hours.toString().padStart(2, '0')}:${minutes
          .toString()
          .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      })
    }

    // Cambiar el modo de ventana primero, luego ocultar el ZenMode
    await window.api.setMode('panel')

    // Pequeño delay para asegurar que la ventana cambió de tamaño
    setTimeout(() => {
      setIsZenMode(false)
    }, 50)

    // Actualizar el progreso
    const ticketProgress = await window.api.getTicketProgress(ticket.id)
    setTicketProgress(ticketProgress)
  }

  const handleTogglePause = () => {
    setIsPaused((prev) => !prev)
  }

  useEffect(() => {
    window.api.startMouseTracking()

    window.api.onMouseInside((inside) => {
      setIsHovered(inside)
    })
  }, [])

  return (
    <Box
      ref={containerRef}
      sx={{
        display: 'flex',
        width: '200px',
        height: '50px',
        overflow: 'visible', // <- Cambiado de 'hidden' a 'visible'
        WebkitAppRegion: 'no-drag',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0px !important',
        backgroundColor: '#16191D',
        userSelect: 'none',
        position: 'fixed',
        top: 0,
        left: 0,
        // REMOVIDO: right: 0, bottom: 0
        zIndex: 19000
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          fontWeight: '600',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100%',
          width: '100%',
          position: 'relative'
        }}
      >
        {/* Timer */}
        <div className="timer px-2 flex gap-2 items-center justify-around w-full">
          <Typography
            variant="body2"
            color="inherit"
            sx={{
              userSelect: 'none',
              whiteSpace: 'nowrap',
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 400,
              fontSize: '0.7rem',
              textTransform: 'none',
              maxWidth: '30ch',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {ticket ? ticket.title : 'Sin título'}
          </Typography>
          <Typography
            variant="body2"
            color="inherit"
            sx={{
              userSelect: 'none',
              whiteSpace: 'nowrap',
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 600,
              fontSize: '0.875rem',
              textTransform: 'none'
            }}
          >
            {hours.toString().padStart(2, '0')} : {minutes.toString().padStart(2, '0')} :{' '}
            {seconds.toString().padStart(2, '0')}
          </Typography>
        </div>

        {/* Overlay de acciones */}
        {isHovered && (
          <Box
            className="actions"
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              backdropFilter: 'blur(4px)',
              zIndex: 10,
              gap: '8px',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                gap: '4px',
                pointerEvents: 'auto',
                alignItems: 'center',
                width: '100%',
                justifyContent: 'space-around'
              }}
            >
              <Box>
                <Button
                  color="#797979"
                  style={{ padding: '5px', minWidth: '0px' }}
                  sx={{
                    WebkitAppRegion: 'drag',
                    pointerEvents: 'auto',
                    textTransform: 'none',
                    margin: 'none !important',
                    cursor: 'grab',
                    '&:active': {
                      cursor: 'grabbing'
                    }
                  }}
                >
                  <DragIndicator
                    sx={{
                      color: '#d4d4d4a9',
                      fontSize: 17,
                      fontWeight: '100',
                      pointerEvents: 'none'
                    }}
                    size={15}
                  />
                </Button>
              </Box>
              <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Button
                  onClick={handleTogglePause}
                  color="#797979"
                  style={{ padding: '5px', minWidth: '0px' }}
                  sx={{ pointerEvents: 'auto', textTransform: 'none', margin: 'none !important' }}
                >
                  {isPaused ? (
                    <CirclePlay
                      size={20}
                      color="#797979"
                      className=" hover:text-white hover:scale-110 transition-all duration-300 "
                    />
                  ) : (
                    <CirclePause
                      className=" hover:text-white hover:scale-110 transition-all duration-300 "
                      size={20}
                      color="#797979"
                    />
                  )}
                </Button>
                <Button
                  variant="contained"
                  onClick={handleDone}
                  sx={{
                    pointerEvents: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    textTransform: 'none',
                    borderRadius: '20px',
                    border: '1px solid #22a55d',
                    bgcolor: 'transparent',
                    maxHeight: '25px',
                    padding: '2px 10px'
                  }}
                >
                  <CircleCheck size={16} color="#29da78" />
                  <Typography
                    sx={{
                      textTransform: 'none',
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      lineHeight: 'normal',
                      color: '#29da78'
                    }}
                    color="#29da78"
                  >
                    Hecho
                  </Typography>
                </Button>
              </Box>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  )
}

ZenMode.propTypes = {
  ticket: propTypes.object,
  isNewProgress: propTypes.bool,
  progressId: propTypes.number
}

export default ZenMode
