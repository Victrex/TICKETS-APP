import { ChevronLeftIcon, Filter, MenuIcon } from 'lucide-react'
import React from 'react'

const Sidebar = ({
  isOpen,
  menuItems,
  selectedItem,
  onItemClick,
  config = {},
  className = '',
  setSidebarOpen,
  sidebarOpen
}) => {
  // Obtener configuración del sidebar desde config.json
  const sidebarConfig = config.sidebar || {}
  const width = sidebarConfig.width || 240
  const sidebarStyles = {
    width: isOpen ? width : 60,
    background: 'linear-gradient(180deg, rgba(6, 67, 107, 0.6), rgba(0, 0, 0, 0.8))',
    borderRight: isOpen ? '1px solid #333' : 'none',
    height: 'calc(100vh)',
    transition: 'all 0.3s ease',
    overflow: 'hidden',
    zIndex: 999,
    position: 'relative',
    backdropFilter: 'blur(12px)', // 👈 efecto blur
    WebkitBackdropFilter: 'blur(12px)', // 👈 soporte Safari
    ...(isOpen
      ? {}
      : {
          marginLeft: '8px',
          marginTop: 'auto',
          marginBottom: 'auto',
          height: 'calc(100vh - 90px)',
          borderRadius: '15px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 4px 16px rgba(0, 0, 0, 0.3)',
          background: 'linear-gradient(180deg, rgba(6, 67, 107, 0.6), rgba(0, 0, 0, 0.7))',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(12px)', // 👈 efecto blur
          WebkitBackdropFilter: 'blur(12px)' // 👈 soporte Safari
        })
  }

  const sidebarContentStyles = {
    paddingTop: isOpen ? '64px' : '16px', // Menos padding cuando está colapsado
    paddingBottom: '16px'
  }

  const menuItemStyles = {
    display: 'flex',
    alignItems: 'center',
    padding: isOpen ? '12px 16px' : '12px 8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    border: 'none',
    background: 'none',
    color: '#ffffff',
    width: '100%',
    textAlign: 'left',
    fontSize: '14px',
    fontFamily: 'inherit',
    borderRadius: isOpen ? '0' : '8px',
    margin: isOpen ? '0' : '4px 8px',
    justifyContent: isOpen ? 'flex-start' : 'center'
  }

  const handleDrawerToggle = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const menuItemHoverStyles = {
    backgroundColor: isOpen ? 'rgba(25, 118, 210, 0.1)' : 'rgba(25, 118, 210, 0.15)',
    ...(isOpen
      ? {}
      : {
          transform: 'scale(1.05)',
          boxShadow: '0 4px 12px rgba(25, 118, 210, 0.2)'
        })
  }

  const menuItemActiveStyles = {
    backgroundColor: 'rgba(25, 118, 210, 0.2)',
    borderRight: isOpen ? '3px solid #1976d2' : 'none',
    ...(isOpen
      ? {}
      : {
          backgroundColor: 'rgba(25, 118, 210, 0.3)',
          boxShadow: '0 2px 8px rgba(25, 118, 210, 0.3)'
        })
  }

  const menuIconStyles = {
    minWidth: '24px',
    marginRight: isOpen ? '16px' : '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'margin 0.3s ease'
  }

  const menuTextStyles = {
    opacity: isOpen ? 1 : 0,
    transition: 'opacity 0.3s ease',
    whiteSpace: 'nowrap',
    overflow: 'hidden'
  }

  const tooltipStyles = {
    position: 'absolute',
    left: '70px',
    backgroundColor: '#333',
    color: '#fff',
    padding: '8px 12px',
    borderRadius: '6px',
    fontSize: '12px',
    whiteSpace: 'nowrap',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
    zIndex: 1000,
    opacity: 0,
    visibility: 'hidden',
    transition: 'opacity 0.2s ease, visibility 0.2s ease',
    pointerEvents: 'none',
    transform: 'translateY(-50%)'
  }

  const showTooltip = (e) => {
    if (!isOpen) {
      const tooltip = e.currentTarget.querySelector('.tooltip')
      if (tooltip) {
        tooltip.style.opacity = '1'
        tooltip.style.visibility = 'visible'
      }
    }
  }

  const hideTooltip = (e) => {
    if (!isOpen) {
      const tooltip = e.currentTarget.querySelector('.tooltip')
      if (tooltip) {
        tooltip.style.opacity = '0'
        tooltip.style.visibility = 'hidden'
      }
    }
  }
  const menuButtonHoverStyles = {
    backgroundColor: 'rgba(255, 255, 255, 0.1)'
  }

  const menuButtonStyles = {
    background: 'none',
    border: 'none',
    color: '#ffffff',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '4px',
    marginRight: '16px',
    width: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.3s ease'
  }

  const iconStyles = {
    width: '24px',
    height: '24px',
    fill: 'currentColor'
  }

  return (
    <div className={`sidebar ${className}`} style={sidebarStyles}>
      <div style={sidebarContentStyles}>
        <div style={{ position: 'relative' }}>
          <button
            style={menuButtonStyles}
            onClick={handleDrawerToggle}
            onMouseEnter={(e) => Object.assign(e.currentTarget.style, menuButtonHoverStyles)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            {isOpen ? <ChevronLeftIcon /> : <MenuIcon />}
          </button>
        </div>
        {menuItems?.map((item, index) => (
          <div key={item.text || item.id || index} style={{ position: 'relative' }}>
            <button
              style={{
                ...menuItemStyles,
                ...(selectedItem === item.text ? menuItemActiveStyles : {})
              }}
              onClick={() => onItemClick && onItemClick(item)}
              onMouseEnter={(e) => {
                if (selectedItem !== item.text) {
                  Object.assign(e.target.style, menuItemHoverStyles)
                }
                showTooltip(e)
              }}
              onMouseLeave={(e) => {
                if (selectedItem !== item.text) {
                  e.target.style.backgroundColor = 'transparent'
                }
                hideTooltip(e)
              }}
            >
              <div style={menuIconStyles}>{item.icon}</div>
              <div style={menuTextStyles}>{item.text}</div>
              {!isOpen && (
                <div className="tooltip" style={tooltipStyles}>
                  {item.text}
                </div>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Sidebar
