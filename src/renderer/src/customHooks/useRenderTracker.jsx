import { useEffect, useRef } from 'react'

/**
 * Hook personalizado para trackear renders de componentes
 * @param {string} componentName - Nombre del componente a trackear
 * @param {any} props - Props del componente (opcional)
 */
export const useRenderTracker = (componentName, props = {}) => {
  useEffect(() => {
    console.log(`🔄 ${componentName} renderizado`, {
      timestamp: new Date().toISOString(),
      props: Object.keys(props).length > 0 ? props : 'Sin props'
    })
  })

  useEffect(() => {
    console.log(`🎯 ${componentName} montado`)
    return () => {
      console.log(`💀 ${componentName} desmontado`)
    }
  }, [componentName])
}

/**
 * Hook para trackear re-renders por cambios de props
 */
export const useWhyDidYouUpdate = (name, props) => {
  const previous = useRef()
  
  useEffect(() => {
    if (previous.current) {
      const allKeys = Object.keys({ ...previous.current, ...props })
      const changedProps = {}
      
      allKeys.forEach(key => {
        if (previous.current[key] !== props[key]) {
          changedProps[key] = {
            from: previous.current[key],
            to: props[key]
          }
        }
      })
      
      if (Object.keys(changedProps).length > 0) {
        console.log(`🔄 ${name} re-renderizado por:`, changedProps)
      }
    }
    
    previous.current = props
  })
}

export default useRenderTracker