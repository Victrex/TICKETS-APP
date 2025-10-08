import { createContext, useState, useEffect } from 'react'
import { electronWindowService } from '../services/electron-services'

const AppContext = createContext()

const AppProvider = ({ children }) => {
  // Estado global de la aplicación
  const [isPanelMode, setIsPanelMode] = useState(false)
  const [activeTab, setActiveTab] = useState(0)
  const [tickets, setTickets] = useState([])
  const [ticketProgress, setTicketProgress] = useState([])
  const [priorityQueue, setPriorityQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [isZenMode, setIsZenMode] = useState(false)
  const [currentMode, setCurrentMode] = useState('normal')
  // Vista principal seleccionada (tickets | reports | otros futuros)
  const [mainView, setMainView] = useState('tickets')

  // Inicializar el servicio de Electron con los setters del contexto
  useEffect(() => {
    electronWindowService.initialize({
      setIsZenMode,
      setCurrentMode
    })
  }, [])

  return (
    <AppContext.Provider
      value={{
        isPanelMode,
        setIsPanelMode,
        activeTab,
        setActiveTab,
        tickets,
        setTickets,
        priorityQueue,
        setPriorityQueue,
        loading,
        setLoading,
        selectedTicket,
        setSelectedTicket,
        showDetails,
        setShowDetails,
        isZenMode,
        setIsZenMode,
        currentMode,
        setCurrentMode,
        ticketProgress,
        setTicketProgress,
        mainView,
        setMainView
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

AppProvider.propTypes = {
  children: (props, propName, componentName) => {
    if (!props[propName]) {
      return new Error(`Missing prop ${propName} in ${componentName}`)
    }
  }
}

export { AppContext, AppProvider }
