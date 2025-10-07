import { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Grid,
  Alert,
  Tooltip
} from '@mui/material'
import { Save as SaveIcon, RestartAlt as ResetIcon, Info as InfoIcon } from '@mui/icons-material'
import useConfig from '../customHooks/useConfig'

const Settings = () => {
  const { config, loading, error } = useConfig()
  const [settings, setSettings] = useState(null)
  const [saveStatus, setSaveStatus] = useState(null)

  useEffect(() => {
    if (config) {
      setSettings({
        app: {
          name: config.app?.name || 'Mi Aplicación',
          version: config.app?.version || '1.0.0',
          description: config.app?.description || 'Aplicación Electron con React y Material-UI'
        },
        theme: {
          mode: config.theme?.mode || 'dark',
          primaryColor: config.theme?.primaryColor || '#1976d2',
          secondaryColor: config.theme?.secondaryColor || '#dc004e'
        },
        sidebar: {
          width: config.sidebar?.width || 240,
          collapsible: config.sidebar?.collapsible || true,
          defaultOpen: config.sidebar?.defaultOpen || true
        },
        window: {
          width: config.window?.width || 1200,
          height: config.window?.height || 800,
          minWidth: config.window?.minWidth || 800,
          minHeight: config.window?.minHeight || 600
        },
        features: {
          autoUpdater: config.features?.autoUpdater || true,
          notifications: config.features?.notifications || true,
          tray: config.features?.tray || false
        },
        development: {
          devTools: config.development?.devTools || true,
          hotReload: config.development?.hotReload || true
        }
      })
    }
  }, [config])

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
        <Typography>Cargando configuración...</Typography>
      </Box>
    )
  }

  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 3 }}>
          Error al cargar configuración: {error}
        </Alert>
      </Box>
    )
  }

  if (!settings) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
        <Typography>Inicializando configuración...</Typography>
      </Box>
    )
  }

  const handleChange = (section, key, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }))
  }

  const handleSave = () => {
    try {
      // En una app real, aquí guardarías la configuración
      // Por ahora solo simularemos el guardado
      console.log('Configuración guardada:', settings)
      setSaveStatus({ type: 'success', message: 'Configuración guardada exitosamente' })
      setTimeout(() => setSaveStatus(null), 3000)
    } catch (error) {
      setSaveStatus({ type: 'error', message: 'Error al guardar la configuración' })
      setTimeout(() => setSaveStatus(null), 3000)
    }
  }

  const handleReset = () => {
    if (config) {
      setSettings({
        app: {
          name: config.app?.name || 'Mi Aplicación',
          version: config.app?.version || '1.0.0',
          description: config.app?.description || 'Aplicación Electron con React y Material-UI'
        },
        theme: {
          mode: config.theme?.mode || 'dark',
          primaryColor: config.theme?.primaryColor || '#1976d2',
          secondaryColor: config.theme?.secondaryColor || '#dc004e'
        },
        sidebar: {
          width: config.sidebar?.width || 240,
          collapsible: config.sidebar?.collapsible || true,
          defaultOpen: config.sidebar?.defaultOpen || true
        },
        window: {
          width: config.window?.width || 1200,
          height: config.window?.height || 800,
          minWidth: config.window?.minWidth || 800,
          minHeight: config.window?.minHeight || 600
        },
        features: {
          autoUpdater: config.features?.autoUpdater || true,
          notifications: config.features?.notifications || true,
          tray: config.features?.tray || false
        },
        development: {
          devTools: config.development?.devTools || true,
          hotReload: config.development?.hotReload || true
        }
      })
      setSaveStatus({ type: 'info', message: 'Configuración restablecida a valores por defecto' })
      setTimeout(() => setSaveStatus(null), 3000)
    }
  }

  return (
    <Box>
      <Typography variant="h4" mb={3}>
        Configuración
      </Typography>

      {saveStatus && (
        <Alert severity={saveStatus.type} sx={{ mb: 3 }}>
          {saveStatus.message}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Información de la aplicación */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Información de la Aplicación
              </Typography>
              <TextField
                fullWidth
                label="Nombre de la aplicación"
                value={settings.app.name}
                onChange={(e) => handleChange('app', 'name', e.target.value)}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Versión"
                value={settings.app.version}
                disabled
                margin="normal"
                helperText="La versión se actualiza automáticamente"
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Descripción"
                value={settings.app.description}
                onChange={(e) => handleChange('app', 'description', e.target.value)}
                margin="normal"
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Configuración del tema */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tema
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.theme.mode === 'dark'}
                      onChange={(e) => handleChange('theme', 'mode', e.target.checked ? 'dark' : 'light')}
                    />
                  }
                  label="Modo oscuro"
                />
                <TextField
                  label="Color primario"
                  type="color"
                  value={settings.theme.primaryColor}
                  onChange={(e) => handleChange('theme', 'primaryColor', e.target.value)}
                  sx={{ width: 120 }}
                />
                <TextField
                  label="Color secundario"
                  type="color"
                  value={settings.theme.secondaryColor}
                  onChange={(e) => handleChange('theme', 'secondaryColor', e.target.value)}
                  sx={{ width: 120 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Configuración de la barra lateral */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Barra Lateral
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField
                  type="number"
                  label="Ancho (px)"
                  value={settings.sidebar.width}
                  onChange={(e) => handleChange('sidebar', 'width', parseInt(e.target.value))}
                  inputProps={{ min: 200, max: 400 }}
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.sidebar.collapsible}
                      onChange={(e) => handleChange('sidebar', 'collapsible', e.target.checked)}
                    />
                  }
                  label="Colapsable"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.sidebar.defaultOpen}
                      onChange={(e) => handleChange('sidebar', 'defaultOpen', e.target.checked)}
                    />
                  }
                  label="Abierta por defecto"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Configuración de ventana */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Ventana
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Ancho"
                    value={settings.window.width}
                    onChange={(e) => handleChange('window', 'width', parseInt(e.target.value))}
                    inputProps={{ min: 800 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Alto"
                    value={settings.window.height}
                    onChange={(e) => handleChange('window', 'height', parseInt(e.target.value))}
                    inputProps={{ min: 600 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Ancho mínimo"
                    value={settings.window.minWidth}
                    onChange={(e) => handleChange('window', 'minWidth', parseInt(e.target.value))}
                    inputProps={{ min: 600 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Alto mínimo"
                    value={settings.window.minHeight}
                    onChange={(e) => handleChange('window', 'minHeight', parseInt(e.target.value))}
                    inputProps={{ min: 400 }}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Características */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Características
              </Typography>
              <Box display="flex" flexDirection="column" gap={1}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.features.autoUpdater}
                      onChange={(e) => handleChange('features', 'autoUpdater', e.target.checked)}
                    />
                  }
                  label={
                    <Box display="flex" alignItems="center" gap={1}>
                      Actualizaciones automáticas
                      <Tooltip title="Busca automáticamente actualizaciones de la aplicación">
                        <InfoIcon fontSize="small" color="action" />
                      </Tooltip>
                    </Box>
                  }
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.features.notifications}
                      onChange={(e) => handleChange('features', 'notifications', e.target.checked)}
                    />
                  }
                  label="Notificaciones del sistema"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.features.tray}
                      onChange={(e) => handleChange('features', 'tray', e.target.checked)}
                    />
                  }
                  label={
                    <Box display="flex" alignItems="center" gap={1}>
                      Icono en bandeja del sistema
                      <Tooltip title="Mantiene la aplicación en la bandeja del sistema">
                        <InfoIcon fontSize="small" color="action" />
                      </Tooltip>
                    </Box>
                  }
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Configuración de desarrollo */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Desarrollo
                <Typography variant="caption" color="text.secondary" ml={1}>
                  (Solo en modo desarrollo)
                </Typography>
              </Typography>
              <Box display="flex" flexDirection="column" gap={1}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.development.devTools}
                      onChange={(e) => handleChange('development', 'devTools', e.target.checked)}
                    />
                  }
                  label="Herramientas de desarrollo"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.development.hotReload}
                      onChange={(e) => handleChange('development', 'hotReload', e.target.checked)}
                    />
                  }
                  label="Recarga en caliente"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Botones de acción */}
      <Box mt={4} display="flex" gap={2} justifyContent="flex-end">
        <Button
          variant="outlined"
          startIcon={<ResetIcon />}
          onClick={handleReset}
        >
          Restablecer
        </Button>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSave}
        >
          Guardar Cambios
        </Button>
      </Box>
    </Box>
  )
}

export default Settings
