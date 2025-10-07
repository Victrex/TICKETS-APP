/* eslint-disable no-unused-vars */
import { useContext, useState } from 'react'
import Sidebar from '../components/Sidebar'
import PropTypes from 'prop-types'
import { AppContext } from '../context/AppContext'

const AppTemplate = ({
  children,
  config = {},
  menuItems = [],
  selectedItem,
  onItemClick,
  appTitle,
  appVersion,
  className = ''
}) => {
  // Usar configuración desde config.json
  const sidebarConfig = config.sidebar || {}
  const { isPanelMode } = useContext(AppContext)
  const [sidebarOpen, setSidebarOpen] = useState(sidebarConfig.defaultOpen ?? false)

  // Estilos
  const appStyles = {
    display: 'flex',
    height: 'calc(100vh )',
    fontFamily: "'Roboto', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: '#282C34',
    color: '#ffffff',
    overflow: 'hidden',
    marginTop: '32px'
  }

  const mainContentStyles = {
    flex: 1,
    padding: '80px 24px 24px 24px',
    backgroundColor: '#282C34',
    overflowY: 'auto',
    transition: 'margin-left 0.3s ease'
  }

  return (
    <div className={`app-template ${className}`} style={appStyles}>
      {/* Sidebar */}
      {!isPanelMode && (
        <Sidebar
          isOpen={sidebarOpen}
          menuItems={menuItems}
          selectedItem={selectedItem}
          onItemClick={onItemClick}
          config={config}
          setSidebarOpen={setSidebarOpen}
          sidebarOpen={sidebarOpen}
        />
      )}

      {/* App Bar */}
      {/*       <div style={appBarStyles}>
        <button
          style={menuButtonStyles}
          onClick={handleDrawerToggle}
          onMouseEnter={(e) => Object.assign(e.currentTarget.style, menuButtonHoverStyles)}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          {sidebarOpen ? <ChevronLeftIcon /> : <MenuIcon />}
        </button>
        <h1 style={appTitleStyles}>{appTitle || config?.app?.name || 'Mi Aplicación'}</h1>
        <div style={versionStyles}>v{appVersion || config?.app?.version || '1.0.0'}</div>
      </div> */}

      {/* Main Content */}
      <div style={mainContentStyles}>{children}</div>
    </div>
  )
}

AppTemplate.propTypes = {
  children: PropTypes.node.isRequired,
  config: PropTypes.object,
  menuItems: PropTypes.array,
  selectedItem: PropTypes.string,
  onItemClick: PropTypes.func,
  appTitle: PropTypes.string,
  appVersion: PropTypes.string,
  className: PropTypes.string
}

export default AppTemplate
