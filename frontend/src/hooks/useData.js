import { useState, useEffect, useCallback } from 'react'

/**
 * Hook genérico para llamadas a la API de n8n.
 * Si la API falla (n8n no disponible), usa los datos mock automáticamente.
 */
export function useData(fetchFn, mockData, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [usandoMock, setUsandoMock] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchFn()
      setData(result)
      setUsandoMock(false)
    } catch (err) {
      console.warn('n8n no disponible, usando datos de demostración:', err.message)
      setData(mockData)
      setUsandoMock(true)
      setError(null) // No mostrar error, silenciosamente usar mock
    } finally {
      setLoading(false)
    }
  }, deps) // eslint-disable-line

  useEffect(() => { load() }, [load])

  return { data, loading, error, usandoMock, refetch: load }
}
