import { useContext } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Tooltip } from '@mui/material'
import { AppContext } from '../context/AppContext'

// Función helper para manejar localStorage de manera segura
const setPanelModeToStorage = (value) => {
  try {
    localStorage.setItem('isPanelMode', JSON.stringify(value))
  } catch (error) {
    console.warn('Error saving isPanelMode to localStorage:', error)
  }
}

const HomeHeader = ({ setIsTicketForm }) => {
  const { isPanelMode, setIsPanelMode, setCurrentMode } = useContext(AppContext)

  const handlePanelMode = () => {
    const newPanelMode = !isPanelMode

    // Actualizar el estado
    setIsPanelMode(newPanelMode)

    // Guardar en localStorage usando la función helper
    setPanelModeToStorage(newPanelMode)

    // Llamar a la API si existe
    if (window.api?.setMode) {
      window.api.setMode(newPanelMode ? 'panel' : 'normal')
      setCurrentMode(newPanelMode ? 'panel' : 'normal')
    }
  }

  const handleOpenTicketForm = () => {
    setIsTicketForm(true)
  }

  return (
    <div className="select-none">
      <section className="backdrop-blur-sm bg-gradient-to-r from-slate-800/40 via-slate-700/30 to-slate-800/40 border-b border-slate-600/40 shadow-inner">
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          {/* Panel toggle */}
          <Tooltip title={isPanelMode ? 'Salir de panel' : 'Entrar en panel'} arrow>
            <button
              onClick={handlePanelMode}
              className={`group relative flex items-center justify-center w-10 h-10 rounded-xl border border-slate-500/50 shadow-sm overflow-hidden transition-all duration-300
              bg-gradient-to-br from-slate-700/60 to-slate-900/60 hover:from-slate-600/70 hover:to-slate-800/70
              hover:shadow-slate-900/40 hover:shadow-lg active:scale-95`}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.12),transparent_60%)]" />
              {!isPanelMode ? (
                <ChevronLeft
                  size={20}
                  className="text-slate-200 transition-transform duration-300 group-hover:-translate-x-[2px]"
                />
              ) : (
                <ChevronRight
                  size={20}
                  className="text-slate-200 transition-transform duration-300 group-hover:translate-x-[2px]"
                />
              )}

            </button>
          </Tooltip>

          {/* Center subtle title / branding placeholder */}
          <div className="flex-1 flex items-center justify-center pointer-events-none">
            <div className="text-xs md:text-sm font-light tracking-wider text-slate-300/70 uppercase">
              Tickets Workspace
            </div>
          </div>

          {/* Add ticket */}
          <Tooltip title="Crear Ticket" arrow>
            <button
              onClick={handleOpenTicketForm}
              className="group relative flex items-center justify-center w-10 h-10 rounded-xl border-2 border-slate-500/60 hover:border-transparent overflow-hidden transition-all duration-400 bg-transparent active:scale-95"
            >
              {/* Capa de borde con gradiente solo visible en hover (usando máscara para dejar solo el anillo) */}
              <span
                className="pointer-events-none absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: 'linear-gradient(130deg,#10b981,#059669,#0ea5e9)',
                  padding: '2px',
                  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude'
                }}
              />
              {/* Interior (mantiene transparencia, se puede ajustar si quieres un leve blur) */}
              <span className="absolute inset-[2px] rounded-[10px] bg-transparent backdrop-blur-[1px]" />
              <Plus
                size={20}
                className="relative z-10 text-slate-200 transition-transform duration-300 group-hover:rotate-90"
              />
            </button>
          </Tooltip>
        </div>
      </section>
    </div>
  )
}

HomeHeader.propTypes = {
  setIsTicketForm: Function
}

export default HomeHeader
