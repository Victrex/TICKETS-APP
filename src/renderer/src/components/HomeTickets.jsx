import { useEffect, useState } from 'react'
import TicketCard from './TicketCard'

const HomeTickets = () => {
  const [tickets, setTickets] = useState([])
  useEffect(() => {
    const fetchTickets = async () => {
      const tickets = await window.api.getTickets()
      console.log('Fetched tickets:', tickets)
      setTickets(tickets)
    }

    fetchTickets()
  }, [])
  return (
    <div className="flex flex-col gap-4 p-4">
      {tickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} />
      ))}
    </div>
  )
}

export default HomeTickets
