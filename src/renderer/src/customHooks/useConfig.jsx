import { useState, useEffect } from 'react'

// Hook para cargar y gestionar la configuración
const useConfig = () => {
  const [config, setConfig] = useState({
    app: {
      name: 'Mi Aplicación',
      version: '1.0.0',
      description: 'Aplicación Electron con React'
    },
    theme: {
      mode: 'dark',
      primaryColor: '#1976d2',
      secondaryColor: '#dc004e'
    },
    sidebar: {
      width: 240,
      collapsible: true,
      defaultOpen: false
    },
    window: {
      width: 1200,
      height: 800,
      minWidth: 800,
      minHeight: 600
    },
    features: {
      autoUpdater: true,
      notifications: true,
      tray: false
    },
    development: {
      devTools: true,
      hotReload: true
    }
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadConfig()
    // Failsafe: si por alguna razón loading no se pone en false, forzarlo después de 2 segundos
    const timeoutId = setTimeout(() => {
      setLoading(false)
    }, 2000)

    return () => clearTimeout(timeoutId)
  }, [])

  const loadConfig = async () => {
    try {
      setLoading(true)
      setError(null)

      // En entorno Electron
      if (window.electronAPI && window.electronAPI.getConfig) {
        try {
          const loadedConfig = await window.electronAPI.getConfig()
          if (loadedConfig) {
            setConfig((prevConfig) => ({ ...prevConfig, ...loadedConfig }))
          }
        } catch (electronError) {
          console.warn('No se pudo cargar config desde Electron API, usando configuración por defecto')
        }
      }
      // En desarrollo web (simulado)
      else if (process.env.NODE_ENV === 'development') {
        // Simular carga de config en desarrollo
        console.log('Usando configuración por defecto en desarrollo')
      }
      // En producción web, podrías cargar desde una API o archivo estático
      else {
        try {
          const response = await fetch('/config.json')
          if (response.ok) {
            const loadedConfig = await response.json()
            setConfig((prevConfig) => ({ ...prevConfig, ...loadedConfig }))
          }
        } catch (fetchError) {
          console.warn(
            'No se pudo cargar config.json desde /public, usando configuración por defecto'
          )
        }
      }
    } catch (err) {
      console.error('Error al cargar configuración:', err)
      setError(err.message)
    } finally {
      // Asegurarse de que loading siempre se ponga en false
      setLoading(false)
    }
  }

  const saveConfig = async (newConfig) => {
    try {
      const updatedConfig = { ...config, ...newConfig }

      // En entorno Electron
      if (window.electronAPI) {
        const result = await window.electronAPI.saveConfig(updatedConfig)
        if (result.success) {
          setConfig(updatedConfig)
          return { success: true }
        } else {
          throw new Error(result.error)
        }
      }
      // En desarrollo/web
      else {
        setConfig(updatedConfig)
        console.log('Configuración guardada en memoria:', updatedConfig)
        return { success: true }
      }
    } catch (err) {
      console.error('Error al guardar configuración:', err)
      return { success: false, error: err.message }
    }
  }

  const updateConfig = (path, value) => {
    setConfig((prevConfig) => {
      const newConfig = { ...prevConfig }
      const keys = path.split('.')
      let current = newConfig

      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {}
        current = current[keys[i]]
      }

      current[keys[keys.length - 1]] = value
      return newConfig
    })
  }

  const getConfigValue = (path, defaultValue = null) => {
    const keys = path.split('.')
    let current = config

    for (const key of keys) {
      if (current[key] === undefined) return defaultValue
      current = current[key]
    }

    return current
  }

  return {
    config,
    loading,
    error,
    loadConfig,
    saveConfig,
    updateConfig,
    getConfigValue
  }
}

export default useConfig
