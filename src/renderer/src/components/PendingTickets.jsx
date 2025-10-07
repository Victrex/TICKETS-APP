import React from 'react'
import AllTickets from './AllTickets'

const PendingTickets = ({ tickets = [], onRefresh, onViewTicket, onAddToQueue }) => {
  // Filtrar solo tickets pendientes (status = 1)
  const pendingTickets = tickets.filter(ticket => ticket.status === 1)

  return (
    <AllTickets 
      tickets={pendingTickets}
      onRefresh={onRefresh}
      onViewTicket={onViewTicket}
      onAddToQueue={onAddToQueue}
      title="Tickets Pendientes"
    />
  )
}

export default PendingTickets
