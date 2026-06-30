import { Routes, Route } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Productos from './pages/Productos'
import Alertas from './pages/Alertas'
import Historial from './pages/Historial'
import { api, MOCK } from './services/api'

export default function App() {
  const [alertCount, setAlertCount] = useState(0)

  useEffect(() => {
    const loadAlertCount = async () => {
      try {
        const data = await api.getAlertas()
        const lista = Array.isArray(data) ? data : []
        setAlertCount(lista.filter(a => !a.visto).length)
      } catch {
        setAlertCount(MOCK.alertas.length)
      }
    }
    loadAlertCount()
    // Refrescar cada 5 minutos
    const interval = setInterval(loadAlertCount, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Layout alertCount={alertCount}>
      <Routes>
        <Route path="/"          element={<Dashboard />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/alertas"   element={<Alertas />} />
        <Route path="/historial" element={<Historial />} />
      </Routes>
    </Layout>
  )
}
