// Script para inspeccionar renders en desarrollo
// Puedes ejecutar esto en la consola del navegador de Electron

// 1. Ver todos los renders en la consola
console.log('🔍 Para ver renders, abre la consola y observa los logs que empiezan con 🔄')

// 2. Función para contar renders por componente
window.renderStats = {}

// Sobrescribe console.log para capturar renders
const originalLog = console.log
console.log = function(...args) {
  if (args[0] && args[0].includes('🔄')) {
    const componentName = args[0].split(' ')[1]
    window.renderStats[componentName] = (window.renderStats[componentName] || 0) + 1
  }
  originalLog.apply(console, args)
}

// 3. Función para ver estadísticas de renders
window.showRenderStats = () => {
  console.table(window.renderStats)
  return window.renderStats
}

// 4. Resetear estadísticas
window.resetRenderStats = () => {
  window.renderStats = {}
  console.log('🔄 Estadísticas de render reseteadas')
}

console.log(`
🔍 HERRAMIENTAS DE DEBUGGING INSTALADAS:

1. Ver estadísticas: showRenderStats()
2. Resetear stats: resetRenderStats()
3. Los logs de render aparecen automáticamente en la consola

Ejemplo de uso:
- Abre la consola (F12)
- Ejecuta: showRenderStats()
- Interactúa con la app
- Ejecuta: showRenderStats() para ver qué se renderizó
`)

export default {}