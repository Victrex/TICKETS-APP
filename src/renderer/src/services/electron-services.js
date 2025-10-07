/**
 * Servicio para manejar la comunicación con Electron IPC
 * y sincronizar estados globales del contexto
 */
class ElectronWindowService {
  constructor() {
    this.contextSetters = null
    this.currentMode = 'normal'
  }

  /**
   * Inicializa el servicio con los setters del contexto
   * Debe ser llamado una vez al iniciar la app
   */
  initialize(contextSetters) {
    this.contextSetters = contextSetters
    console.log('🔧 ElectronWindowService inicializado')
  }

  /**
   * Cambia el modo de la ventana de Electron y actualiza el contexto
   * @param {'normal' | 'panel' | 'zen'} mode - El modo de ventana
   */
  setMode(mode) {
    if (!this.contextSetters) {
      console.error('❌ ElectronWindowService no ha sido inicializado. Llama initialize() primero.')
      return
    }

    // Validar modo
    const validModes = ['normal', 'panel', 'zen']
    if (!validModes.includes(mode)) {
      console.error(`❌ Modo inválido: ${mode}. Modos válidos: ${validModes.join(', ')}`)
      return
    }

    console.log(`🔄 Cambiando modo de ventana a: ${mode}`)
    this.currentMode = mode

    // Enviar al proceso principal de Electron
    if (window.api?.setMode) {
      window.api.setMode(mode)
    }

    // Actualizar estados del contexto
    const { setIsZenMode, setCurrentMode } = this.contextSetters

    if (setCurrentMode) {
      setCurrentMode(mode)
    }

    if (setIsZenMode) {
      setIsZenMode(mode === 'zen')
    }
  }

  /**
   * Activa el modo Zen
   */
  enableZenMode() {
    this.setMode('zen')
  }

  /**
   * Desactiva el modo Zen y vuelve al modo normal
   */
  disableZenMode() {
    this.setMode('normal')
  }

  /**
   * Alterna el modo Zen
   */
  toggleZenMode() {
    const newMode = this.currentMode === 'zen' ? 'normal' : 'zen'
    this.setMode(newMode)
  }

  /**
   * Activa el modo Panel
   */
  enablePanelMode() {
    this.setMode('panel')
  }

  /**
   * Desactiva el modo Panel y vuelve al modo normal
   */
  disablePanelMode() {
    this.setMode('normal')
  }

  /**
   * Alterna el modo Panel
   */
  togglePanelMode() {
    const newMode = this.currentMode === 'panel' ? 'normal' : 'panel'
    this.setMode(newMode)
  }

  /**
   * Vuelve al modo normal
   */
  resetToNormal() {
    this.setMode('normal')
  }

  /**
   * Obtiene el modo actual
   */
  getCurrentMode() {
    return this.currentMode
  }

  /**
   * Verifica si está en modo Zen
   */
  isZenMode() {
    return this.currentMode === 'zen'
  }

  /**
   * Verifica si está en modo Panel
   */
  isPanelMode() {
    return this.currentMode === 'panel'
  }

  /**
   * Verifica si está en modo Normal
   */
  isNormalMode() {
    return this.currentMode === 'normal'
  }
}

// Exportar instancia singleton
export const electronWindowService = new ElectronWindowService()

// Exportar clase para testing
export { ElectronWindowService }
