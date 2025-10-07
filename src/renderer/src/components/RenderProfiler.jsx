import { Profiler } from 'react'

/**
 * Componente wrapper para hacer profiling de performance
 * @param {string} id - Identificador único del profiler
 * @param {React.ReactNode} children - Componentes hijos a analizar
 */
const RenderProfiler = ({ id, children }) => {
  const onRender = (id, phase, actualDuration, baseDuration, startTime, commitTime) => {
    console.log(`📊 Profiler: ${id}`, {
      phase, // "mount" o "update"
      actualDuration, // Tiempo que tomó renderizar
      baseDuration, // Tiempo estimado sin memoización
      startTime, // Cuando React empezó a renderizar
      commitTime, // Cuando React commitió los cambios
      performance: actualDuration > 16 ? '🐌 Lento' : '⚡ Rápido'
    })
  }

  return (
    <Profiler id={id} onRender={onRender}>
      {children}
    </Profiler>
  )
}

export default RenderProfiler