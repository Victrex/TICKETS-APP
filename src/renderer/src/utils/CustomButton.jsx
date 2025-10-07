import { Send, Check } from 'lucide-react'
import PropTypes from 'prop-types'

/* 

Componente reutilizable GradientButton
variantes = ['default', 'compact', 'outline', 'rounded', 'glow']
icons = [Send, Check]
height = ['small', 'medium', 'large']
*/
// Componente reutilizable GradientButton
const GradientButton = ({
  variant = 'default',
  size = 'medium',
  children,
  icon: IconComponent = Send,
  onClick,
  disabled = false,
  loading = false,
  success = false,
  className = '',
  type = 'button',
  ...props
}) => {
  // Configuración de tamaños
  const sizeClasses = {
    small: 'px-4 py-2 text-sm',
    medium: 'px-6 py-3 text-base',
    large: 'px-8 py-4 text-lg'
  }

  // Configuración de iconos según tamaño
  const iconSizes = {
    small: 14,
    medium: 18,
    large: 20
  }

  // Clases base comunes
  const baseClasses = `
    relative
    font-medium
    text-white
    rounded-lg
    transition-all
    duration-300
    transform
    focus:outline-none
    focus:ring-4
    focus:ring-blue-500/30
    disabled:cursor-not-allowed
    disabled:transform-none
    flex items-center justify-center space-x-2
    ${sizeClasses[size]}
    ${className}
  `

  // Configuración de variantes
  const variantStyles = {
    default: `
      shadow-lg
      hover:scale-105
      hover:shadow-xl
      ${
        loading
          ? 'bg-gradient-to-r from-blue-600 to-cyan-600'
          : success
            ? 'bg-gradient-to-r from-green-500 to-emerald-500'
            : 'bg-gradient-to-r from-blue-600 via-blue-700 to-emerald-600 hover:from-blue-500 hover:via-blue-600 hover:to-emerald-500'
      }
    `,
    compact: `
      shadow-lg
      hover:scale-105
      hover:shadow-xl
      ${
        loading
          ? 'bg-gradient-to-r from-blue-600 to-cyan-600'
          : success
            ? 'bg-gradient-to-r from-green-500 to-emerald-500'
            : 'bg-gradient-to-r from-blue-600 to-green-500 hover:from-blue-500 hover:to-green-400'
      }
    `,
    outline: `
      bg-transparent 
      border-2 
      border-blue-500 
      text-blue-400 
      shadow-lg
      hover:scale-105
      hover:shadow-xl
      hover:bg-gradient-to-r 
      hover:from-blue-600 
      hover:to-green-500 
      hover:text-white 
      hover:border-transparent
    `,
    rounded: `
      rounded-full
      shadow-lg
      hover:scale-105
      hover:shadow-2xl
      ${
        loading
          ? 'bg-gradient-to-r from-blue-600 to-cyan-600'
          : success
            ? 'bg-gradient-to-r from-green-500 to-emerald-500'
            : 'bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 hover:from-indigo-500 hover:via-blue-500 hover:to-teal-400'
      }
    `,
    glow: `
      shadow-lg
      hover:scale-105
      hover:shadow-2xl
      hover:shadow-cyan-500/25
      animate-pulse
      ${
        loading
          ? 'bg-gradient-to-r from-blue-600 to-cyan-600'
          : success
            ? 'bg-gradient-to-r from-green-500 to-emerald-500'
            : 'bg-gradient-to-r from-blue-500 via-cyan-500 to-emerald-500 hover:from-blue-400 hover:via-cyan-400 hover:to-emerald-400'
      }
    `
  }

  // Renderizado del contenido
  const renderContent = () => {
    if (loading) {
      return (
        <>
          <div
            className={`border-2 border-white border-t-transparent rounded-full animate-spin`}
            style={{ width: iconSizes[size], height: iconSizes[size] }}
          ></div>
          <span>Enviando...</span>
        </>
      )
    }

    if (success) {
      return (
        <>
          <Check size={iconSizes[size]} />
          <span>Enviado</span>
        </>
      )
    }

    return (
      <>
        {IconComponent && <IconComponent size={iconSizes[size]} />}
        <span>{children}</span>
      </>
    )
  }

  return (
    <button
      className={`${baseClasses} ${variantStyles[variant]}`}
      onClick={onClick}
      disabled={disabled || loading}
      type={type}
      {...props}
    >
      {renderContent()}

      {/* Efecto shimmer solo para variantes que lo necesiten */}
      {(variant === 'default' || variant === 'rounded') && (
        <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-700"></div>
      )}

      {variant === 'rounded' && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-700"></div>
      )}
    </button>
  )
}

GradientButton.propTypes = {
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func,
  loading: PropTypes.bool,
  icon: PropTypes.elementType,
  success: PropTypes.bool,
  disabled: PropTypes.bool,
  variant: PropTypes.oneOf(['default', 'compact', 'outline', 'rounded', 'glow']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  className: PropTypes.string,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  height: PropTypes.oneOf(['small', 'medium', 'large'])
}

export default GradientButton
