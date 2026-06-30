import { useState, useMemo } from 'react'
import { Search, TrendingUp, X, Package, ChevronUp, ChevronDown } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend
} from 'recharts'
import { useData } from '../hooks/useData'
import { api, MOCK } from '../services/api'
import {
  StockBar, EstadoBadge, Tendencia,
  Spinner, MockBanner, Section
} from '../components/UI'

function PrediccionModal({ producto, onClose }) {
  const { data, loading } = useData(
    () => api.getPrediccion(producto.id),
    MOCK.prediccion(producto.id),
    [producto.id]
  )

  const pred = data?.prediccion
  const hist = data?.historico_semanal || []

  const chartData = hist.map(h => ({
    semana: new Date(h.semana).toLocaleDateString('es-EC', { month: 'short', day: 'numeric' }),
    salidas: h.salidas,
    entradas: h.entradas,
    promedio: parseFloat(h.promedio_movil || 0).toFixed(1),
  }))

  const estadoColor = {
    out_of_stock: '#ef4444',
    reposicion:   '#f59e0b',
    no_comprar:   '#60a5fa',
    normal:       '#10b981',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70">
      <div className="bg-[#181c27] border border-[#262d3f] rounded-t-2xl sm:rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header modal */}
        <div className="flex items-start justify-between p-5 border-b border-[#262d3f] sticky top-0 bg-[#181c27] z-10">
          <div>
            <p className="text-xs text-slate-500 font-mono mb-0.5">{producto.codigo}</p>
            <h3 className="font-display font-bold text-white text-base">{producto.nombre}</h3>
            <p className="text-xs text-slate-500 mt-0.5">Análisis predictivo — últimas 8 semanas</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white p-1 rounded-lg hover:bg-white/5">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {loading ? <Spinner /> : (
            <>
              {/* Métricas predictivas */}
              {pred && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[#0f1117] rounded-xl p-3 border border-[#262d3f]">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Stock actual</p>
                    <p className="font-display text-2xl font-bold text-white mt-1">{pred.stock_actual}</p>
                    <p className="text-[10px] text-slate-500">{producto.unidad}s</p>
                  </div>
                  <div className="bg-[#0f1117] rounded-xl p-3 border border-[#262d3f]">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Consumo/semana</p>
                    <p className="font-display text-2xl font-bold text-white mt-1">{pred.promedio_salidas_semanal}</p>
                    <p className="text-[10px] text-slate-500">promedio 8 sem.</p>
                  </div>
                  <div className="bg-[#0f1117] rounded-xl p-3 border border-[#262d3f]">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Semanas restantes</p>
                    <p className="font-display text-2xl font-bold mt-1" style={{ color: estadoColor[pred.prediccion_estado] }}>
                      {pred.semanas_restantes > 50 ? '∞' : pred.semanas_restantes}
                    </p>
                    <p className="text-[10px] text-slate-500">al ritmo actual</p>
                  </div>
                  <div className="bg-[#0f1117] rounded-xl p-3 border border-[#262d3f]">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Stock en 4 sem.</p>
                    <p className="font-display text-2xl font-bold text-white mt-1">{pred.stock_en_4_semanas}</p>
                    <p className="text-[10px] text-slate-500">proyectado</p>
                  </div>
                </div>
              )}

              {/* Recomendación */}
              {pred && pred.prediccion_estado !== 'normal' && (
                <div className={`rounded-xl p-4 border ${
                  pred.prediccion_estado === 'out_of_stock' ? 'bg-red-500/10 border-red-500/25' :
                  pred.prediccion_estado === 'reposicion'   ? 'bg-amber-500/10 border-amber-500/25' :
                  'bg-blue-500/10 border-blue-500/25'
                }`}>
                  <p className="text-xs font-semibold mb-1" style={{ color: estadoColor[pred.prediccion_estado] }}>
                    {pred.prediccion_estado === 'out_of_stock' ? '⚠ Alerta: Sin stock pronto' :
                     pred.prediccion_estado === 'reposicion'   ? '↑ Reponer stock' :
                     '✕ No comprar — baja rotación'}
                  </p>
                  <p className="text-xs text-slate-300">
                    {pred.prediccion_estado === 'no_comprar'
                      ? `Rotación muy baja (${pred.promedio_salidas_semanal} und/sem). El stock actual tardará ${Math.ceil(pred.stock_actual / Math.max(pred.promedio_salidas_semanal, 0.1))} semanas en consumirse. No reponer.`
                      : `Cantidad recomendada de compra: `
                    }
                    {pred.prediccion_estado !== 'no_comprar' && (
                      <span className="font-bold text-white">{pred.cantidad_recomendada_compra} {producto.unidad}s</span>
                    )}
                    {pred.prediccion_estado !== 'no_comprar' && ` (cubre 4 semanas + 20% buffer)`}
                  </p>
                </div>
              )}

              {/* Gráfico histórico semanal */}
              {chartData.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    Histórico semanal — Entradas vs Salidas
                  </h4>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                        <XAxis dataKey="semana" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{ background: '#1e2333', border: '1px solid #262d3f', borderRadius: 8, fontSize: 11 }}
                          labelStyle={{ color: '#94a3b8' }}
                        />
                        <Legend wrapperStyle={{ fontSize: 10, color: '#64748b' }} />
                        <Line type="monotone" dataKey="salidas" stroke="#ef4444" strokeWidth={2} dot={false} name="Salidas" />
                        <Line type="monotone" dataKey="entradas" stroke="#10b981" strokeWidth={2} dot={false} name="Entradas" />
                        <Line type="monotone" dataKey="promedio" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 2" dot={false} name="Prom. móvil" />
                        {pred && (
                          <ReferenceLine y={pred.promedio_salidas_semanal} stroke="#f59e0b" strokeDasharray="3 3" />
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Productos() {
  const { data: productos, loading, usandoMock } = useData(api.getProductos, MOCK.productos)
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [orden, setOrden] = useState({ campo: 'estado', dir: 'asc' })
  const [productoModal, setProductoModal] = useState(null)

  const filtrados = useMemo(() => {
    if (!productos) return []
    let list = [...(Array.isArray(productos) ? productos : [])]

    if (busqueda) {
      const q = busqueda.toLowerCase()
      list = list.filter(p =>
        p.nombre?.toLowerCase().includes(q) ||
        p.codigo?.toLowerCase().includes(q) ||
        p.categoria?.toLowerCase().includes(q)
      )
    }
    if (filtroEstado !== 'todos') list = list.filter(p => p.estado === filtroEstado)

    const prioridad = { agotado: 0, critico: 1, bajo: 2, normal: 3 }
    list.sort((a, b) => {
      let va, vb
      if (orden.campo === 'estado') { va = prioridad[a.estado] ?? 4; vb = prioridad[b.estado] ?? 4 }
      else if (orden.campo === 'stock') { va = a.stock_actual; vb = b.stock_actual }
      else if (orden.campo === 'nombre') { va = a.nombre; vb = b.nombre }
      else { va = a[orden.campo]; vb = b[orden.campo] }
      if (va < vb) return orden.dir === 'asc' ? -1 : 1
      if (va > vb) return orden.dir === 'asc' ? 1 : -1
      return 0
    })
    return list
  }, [productos, busqueda, filtroEstado, orden])

  const toggleOrden = (campo) => {
    setOrden(o => o.campo === campo ? { campo, dir: o.dir === 'asc' ? 'desc' : 'asc' } : { campo, dir: 'asc' })
  }

  const SortIcon = ({ campo }) => {
    if (orden.campo !== campo) return null
    return orden.dir === 'asc' ? <ChevronUp size={11} /> : <ChevronDown size={11} />
  }

  if (loading) return <Spinner />

  const conteos = {
    todos: productos?.length ?? 0,
    critico: (Array.isArray(productos) ? productos : []).filter(p => p.estado === 'critico' || p.estado === 'agotado').length,
    bajo: (Array.isArray(productos) ? productos : []).filter(p => p.estado === 'bajo').length,
    normal: (Array.isArray(productos) ? productos : []).filter(p => p.estado === 'normal').length,
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-white">Productos</h1>
        <p className="text-slate-500 text-sm mt-1">Inventario completo con predicción semanal</p>
      </div>

      {usandoMock && <MockBanner />}

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por nombre, código o categoría..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-[#181c27] border border-[#262d3f] rounded-xl text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-600 transition-colors"
          />
        </div>
        <div className="flex gap-1.5">
          {[
            { key: 'todos', label: `Todos (${conteos.todos})` },
            { key: 'critico', label: `Crítico (${conteos.critico})` },
            { key: 'bajo', label: `Bajo (${conteos.bajo})` },
            { key: 'normal', label: `Normal (${conteos.normal})` },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFiltroEstado(f.key)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                filtroEstado === f.key
                  ? 'bg-brand-600 text-white'
                  : 'bg-[#181c27] border border-[#262d3f] text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#262d3f]">
                {[
                  { campo: 'nombre', label: 'Producto' },
                  { campo: 'estado', label: 'Estado' },
                  { campo: 'stock', label: 'Stock actual' },
                  { campo: null, label: 'Nivel' },
                  { campo: null, label: 'Consumo sem.' },
                  { campo: null, label: 'Predicción' },
                ].map((col, i) => (
                  <th
                    key={i}
                    onClick={() => col.campo && toggleOrden(col.campo)}
                    className={`px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap ${col.campo ? 'cursor-pointer hover:text-white select-none' : ''}`}
                  >
                    <span className="flex items-center gap-1">
                      {col.label} <SortIcon campo={col.campo} />
                    </span>
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262d3f]">
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-600">
                    <Package size={24} className="mx-auto mb-2 opacity-40" />
                    No hay productos que coincidan con el filtro
                  </td>
                </tr>
              ) : filtrados.map(p => {
                const tendencia = p.salidas_semana_actual > p.salidas_semana_anterior * 1.2 ? 'sube' : 'normal'
                const semanasRestantes = p.salidas_semana_actual > 0
                  ? Math.round(p.stock_actual / p.salidas_semana_actual * 10) / 10
                  : 99

                return (
                  <tr key={p.id} className="hover:bg-white/[0.015] transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-white font-medium text-sm">{p.nombre}</p>
                      <p className="text-xs text-slate-500 font-mono">{p.codigo} · {p.categoria}</p>
                    </td>
                    <td className="px-4 py-3"><EstadoBadge estado={p.estado} /></td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-white font-medium">{p.stock_actual}</span>
                      <span className="text-slate-600 text-xs ml-1">/ {p.stock_maximo} {p.unidad}</span>
                    </td>
                    <td className="px-4 py-3 min-w-[100px]">
                      <StockBar actual={p.stock_actual} minimo={p.stock_minimo} maximo={p.stock_maximo} />
                      <p className="text-[10px] text-slate-600 mt-1">mín: {p.stock_minimo}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-white font-mono">{p.salidas_semana_actual ?? '—'}</p>
                      <Tendencia actual={p.salidas_semana_actual} anterior={p.salidas_semana_anterior} />
                    </td>
                    <td className="px-4 py-3">
                      {semanasRestantes >= 99 ? (
                        <span className="text-xs text-emerald-400">Stock suficiente</span>
                      ) : semanasRestantes < 1 ? (
                        <span className="text-xs text-red-400 font-medium">⚠ Menos de 1 sem.</span>
                      ) : semanasRestantes < 2 ? (
                        <span className="text-xs text-amber-400">~{semanasRestantes} sem.</span>
                      ) : (
                        <span className="text-xs text-slate-400">{semanasRestantes} semanas</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setProductoModal(p)}
                        className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 ml-auto transition-colors"
                      >
                        <TrendingUp size={12} /> Ver
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {productoModal && (
        <PrediccionModal
          producto={productoModal}
          onClose={() => setProductoModal(null)}
        />
      )}
    </div>
  )
}
