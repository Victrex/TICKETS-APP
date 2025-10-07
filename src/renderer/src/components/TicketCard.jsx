import PropTypes from 'prop-types'
import {
  Clock,
  Timer,
  AlertCircle,
  CheckCircle2,
  PlayCircle,
  PauseCircle,
  XCircle,
  Flag,
  Calendar,
  Hash
} from 'lucide-react'

const TicketCard = ({ ticket, onClick }) => {
  // Configuración de estados
  const statusConfig = {
    1: {
      label: 'Pendiente',
      icon: AlertCircle,
      border: 'border-yellow-500/60',
      iconColor: 'text-yellow-400',
      textColor: 'text-yellow-300'
    },
    2: {
      label: 'En Progreso',
      icon: PlayCircle,
      border: 'border-blue-500/60',
      iconColor: 'text-blue-400',
      textColor: 'text-blue-300'
    },
    3: {
      label: 'Hecho',
      icon: CheckCircle2,
      border: 'border-green-500/60',
      iconColor: 'text-green-400',
      textColor: 'text-green-300'
    },
    4: {
      label: 'En Espera',
      icon: PauseCircle,
      border: 'border-purple-500/60',
      iconColor: 'text-purple-400',
      textColor: 'text-purple-300'
    },
    5: {
      label: 'Cancelado',
      icon: XCircle,
      border: 'border-red-500/60',
      iconColor: 'text-red-400',
      textColor: 'text-red-300'
    }
  }

  // Configuración de prioridades
  const priorityConfig = {
    1: { color: 'text-gray-400', icon: '⬇️', bg: 'bg-gray-500/10' },
    2: { color: 'text-green-400', icon: '📗', bg: 'bg-green-500/10' },
    3: { color: 'text-yellow-400', icon: '📙', bg: 'bg-yellow-500/10' },
    4: { color: 'text-orange-400', icon: '📘', bg: 'bg-orange-500/10' },
    5: { color: 'text-red-400', icon: '📕', bg: 'bg-red-500/10' }
  }

  const status = statusConfig[ticket.status] || statusConfig['1']
  const priority = priorityConfig[ticket.priority] || priorityConfig['1']
  const StatusIcon = status.icon

  return (
    <div
      className={`
        relative
        bg-gray-800/40
        border-slate-500
        border-2
        rounded-xl
        p-4
        cursor-pointer
        transition-all
        duration-300
        hover:scale-[1.02]
        hover:shadow-lg
        hover:shadow-black/30
        hover:bg-gray-800/60
        hover:border-opacity-80
        backdrop-blur-sm
        group
      `}
      onClick={() => onClick && onClick(ticket)}
    >
      {/* Header Row */}
      <div className="flex items-start justify-between mb-1">
        <div className="flex items-center space-x-2 flex-1 min-w-0">
          <StatusIcon className={`${status.iconColor} flex-shrink-0`} size={20} />
          <h3 className="text-white font-semibold text-lg truncate">{ticket.title}</h3>
        </div>

        {/* Priority Badge */}
        <div
          className={`
          bg-gray-700/50
          ${priority.color}
          px-2 py-1 
          rounded-full 
          text-xs 
          font-medium
          flex items-center space-x-1
          flex-shrink-0
          ml-2
          border border-gray-600/50
        `}
        >
          <span>{priority.icon}</span>
          <span>P{ticket.priority}</span>
        </div>
      </div>

      {/* Ticket Number & Description */}
      <div className="space-y-2 mb-2">
        {ticket.ticket && (
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <Hash size={14} />
            <span className="font-mono">{ticket.ticket}</span>
          </div>
        )}

        <p className="text-gray-300 text-sm leading-relaxed line-clamp-1">{ticket.description}</p>
      </div>

      {/* Footer Row */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-700/50">
        {/* Status Badge */}
        <div
          className={`
          ${status.textColor}
          px-3 py-1 
          rounded-lg 
          text-xs 
          font-medium
          bg-gray-700/50
          border
          ${status.border}
        `}
        >
          {status.label}
        </div>

        {/* Time Info */}
        <div className="flex items-center space-x-4 text-xs text-gray-400">
          {ticket.time_estimate && (
            <div className="flex items-center space-x-1">
              <Clock size={12} />
              <span>{ticket.time_estimate}h</span>
            </div>
          )}

          {ticket.time_recorded && (
            <div className="flex items-center space-x-1">
              <Timer size={12} />
              <span className="text-green-400">{ticket.time_recorded}h</span>
            </div>
          )}
        </div>
      </div>

      {/* Hover Glow Effect */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
    </div>
  )
}

TicketCard.propTypes = {
  ticket: PropTypes.shape({
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    status: PropTypes.number.isRequired,
    priority: PropTypes.number.isRequired,
    ticket: PropTypes.string,
    time_estimate: PropTypes.number,
    time_recorded: PropTypes.number
  }).isRequired,
  onClick: PropTypes.func
}

export default TicketCard
