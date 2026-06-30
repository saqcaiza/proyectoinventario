import { Link } from 'react-router-dom'
import {
  Package, AlertTriangle, ShoppingCart, Ban,
  ArrowRight, Activity, DollarSign
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'
import { useData } from '../hooks/useData'
import { api, MOCK } from '../services/api'
import { KPICard, StockBar, EstadoBadge, Spinner, MockBanner } from '../components/UI'

const TooltipCustom = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#1e2333] border border-[#262d3f] rounded-lg px-3 py-2 text-xs">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-white font-medium">{payload[0]?.value}% de capacidad</p>
    </div>
  )
}

export default function Dashboard() {
  const { data, loading, usandoMock } = useData(
    api.getDashboard,
    MOCK.dashboard
  )

  if (loading) return <Spinner />

  const kpi = Array.isArray(data?.kpis) ? data.kpis[0] : data?.kpis
  const criticos = data?.productos_criticos || []

  const chartData = criticos.map(p => ({
    name: p.nombre.split(' ').slice(0, 2).join(' '),
    pct: parseFloat(p.porcentaje_stock) || 0,
    estado: p.estado,
  }))

  const colorBar = (estado) => {
    if (estado === 'critico' || estado === 'agotado') return '#ef4444'
    if (estado === 'bajo') return '#f59e0b'
    return '#10b981'
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Resumen del inventario · Análisis semanal automático
        </p>
      </div>

      {usandoMock && <MockBanner />}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <KPICard
          label="Productos"
          value={kpi?.total_productos ?? '—'}
          sub="activos"
          icon={Package}
          color="brand"
        />
        <KPICard
          label="Sin stock pronto"
          value={kpi?.alertas_criticas ?? '—'}
          sub="alertas críticas"
          icon={AlertTriangle}
          color="red"
          pulse={kpi?.alertas_criticas > 0}
        />
        <KPICard
          label="Reponer"
          value={kpi?.alertas_reposicion ?? '—'}
          sub="productos"
          icon={ShoppingCart}
          color="amber"
        />
        <KPICard
          label="No comprar"
          value={kpi?.alertas_no_comprar ?? '—'}
          sub="sobre-stock"
          icon={Ban}
          color="blue"
        />
        <KPICard
          label="Movimientos"
          value={kpi?.movimientos_semana ?? '—'}
          sub="esta semana"
          icon={Activity}
          color="emerald"
        />
        <KPICard
          label="Valor stock"
          value={`$${parseFloat(kpi?.valor_inventario ?? 0).toLocaleString('es-EC', { minimumFractionDigits: 0 })}`}
          sub="inventario total"
          icon={DollarSign}
          color="brand"
        />
      </div>

      {/* Gráfico + tabla */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Gráfico de stock */}
        <div className="card p-5">
          <h2 className="font-display font-semibold text-white text-sm mb-1">
            % de capacidad — Productos críticos
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Línea roja = mínimo de seguridad
          </p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  tickFormatter={v => `${v}%`}
                />
                <Tooltip content={<TooltipCustom />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={colorBar(entry.estado)} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabla de críticos */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#262d3f]">
            <h2 className="font-display font-semibold text-white text-sm">
              Productos más críticos
            </h2>
            <Link
              to="/productos"
              className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors"
            >
              Ver todos <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-[#262d3f]">
            {criticos.slice(0, 5).map((p) => (
              <div key={p.id} className="px-5 py-3 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm text-white font-medium truncate">{p.nombre}</p>
                      <EstadoBadge estado={p.estado} />
                    </div>
                    <div className="flex items-center gap-2">
                      <StockBar actual={p.stock_actual} minimo={p.stock_minimo} maximo={p.stock_maximo} />
                      <span className="text-xs text-slate-500 flex-shrink-0">
                        {p.stock_actual}/{p.stock_maximo}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 border-t border-[#262d3f]">
            <Link
              to="/alertas"
              className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
            >
              <AlertTriangle size={11} />
              Ver todas las alertas activas <ArrowRight size={11} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
