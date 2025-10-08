import { useContext, useEffect, useState } from 'react'
import TicketsForm from './TicketsForm'
import HomeHeader from './HomeHeader'
import TicketManager from './TicketManager'
import { ReportContainer } from './reportsComponents'
import { AppContext } from '../context/AppContext'

const Home = () => {
  const [open, setOpen] = useState(false)
  const { isZenMode, setIsZenMode } = useContext(AppContext)
  const { setCurrentMode, setIsPanelMode, mainView } = useContext(AppContext)

  useEffect(() => {
    const fetchInitialMode = async () => {
      try {
        const mode = await window.api.getCurrentMode()
        setCurrentMode(mode)
        setIsZenMode(mode === 'zen')
        setIsPanelMode(mode === 'panel')
      } catch (error) {
        console.error('Error fetching initial mode:', error)
      }
    }
    fetchInitialMode()
  })
  return (
    <div>
      <div>{!isZenMode && mainView !== 'reports' && <HomeHeader setIsTicketForm={setOpen} />}</div>
      {mainView === 'tickets' && <TicketManager />}
      {mainView === 'reports' && <ReportContainer />}
      <TicketsForm open={open} setOpen={setOpen} />
    </div>
  )
}

export default Home
