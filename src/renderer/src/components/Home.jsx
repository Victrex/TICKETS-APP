import { useContext, useEffect, useState } from 'react'
import TicketsForm from './TicketsForm'
import HomeHeader from './HomeHeader'
import TicketManager from './TicketManager'
import { AppContext } from '../context/AppContext'

const Home = () => {
  const [open, setOpen] = useState(false)
  const { isZenMode, setIsZenMode } = useContext(AppContext)
  const { currentMode, setCurrentMode, isPanelMode, setIsPanelMode } = useContext(AppContext)

  useEffect(() => {
    const fetchInitialMode = async () => {
      try {
        const mode = await window.api.getCurrentMode()
        setCurrentMode(mode)
        setIsZenMode(mode === 'zen')
        setIsPanelMode(mode === 'panel')
        console.log('Fetching initial mode from main process... ', mode)
      } catch (error) {
        console.error('Error fetching initial mode:', error)
      }
    }
    fetchInitialMode()
  })
  return (
    <div>
      <div>{!isZenMode === true ? <HomeHeader setIsTicketForm={setOpen} /> : null}</div>
      <TicketManager />
      <TicketsForm open={open} setOpen={setOpen} />
    </div>
  )
}

export default Home
