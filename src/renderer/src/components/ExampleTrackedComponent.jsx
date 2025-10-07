// Ejemplo de cómo usar el hook de tracking en cualquier componente

import React from 'react'
import useRenderTracker from '../customHooks/useRenderTracker'

const ExampleComponent = ({ ticket, isVisible }) => {
  // Trackear renders de este componente
  useRenderTracker('ExampleComponent', { ticket, isVisible })

  return (
    <div>
      <h3>Ejemplo de componente trackeado</h3>
      {ticket && <p>Ticket: {ticket.title}</p>}
      {isVisible && <p>Componente visible</p>}
    </div>
  )
}

export default ExampleComponent