import { useState } from 'react'
import { AlertTriangle, ShoppingCart, Ban, Check, Bell } from 'lucide-react'
import { useData } from '../hooks/useData'
import { api, MOCK } from '../services/api'
import { AlertaBadge, Spinner, MockBanner } from '../components/UI'

const TIPOS = [
  { key: 'todos',        label: 'Todas',         icon: Bell },
  { key: 'out_of_stock', label: 'Sin stock',      icon: AlertTriangle },
  { key: 'reposicion',   label: 'Reponer',        icon: ShoppingCart },
  { key: 'no_comprar',   label: 'No comprar',     icon: Ban },
]

function AlertaCard({ alerta }) {
  const config = {
    out_of_stock: {
      bg: 'bg-red-500/8 border-red-500/20 hover:border-red-500/40',
      icon: AlertTriangle,
      iconColor: 'text-red-400',
      iconBg: 'bg-red-500/15',
      titleColor: 'text-red-400',
    },
    reposicion: {
      bg: 'bg-amber-500/8 border-amber-500/20 hover:border-amber-500/40',
      icon: ShoppingCart,
      iconColor: 'text-amber-400',
      iconBg: 'bg-amber-500/15',
      titleColor: 'text-amber-400',
    },
    no_comprar: {
      bg: 'bg-blue-500/8 border-blue-500/20 hover:border-blue-500/40',
      icon: Ban,
      iconColor: 'text-blue-400',
      iconBg: 'bg-blue-500/15',
      titleColor: 'text-blue-400',
    },
  }
  const c = config[alerta.tipo] || config.reposicion
  const Icon = c.icon

  const tiempoRelativo = (fecha) => {
    try {
      const diff = Date.now() - new Date(fecha).getTime()
      const h = Math.floor(diff / 3600000)
      if (h < 1) return 'Hace menos de 1h'
      if (h < 24) return `Hace ${h}h`
      return `Hace ${Math.floor(h / 24)} días`
    } catch { return '' }
  }

  return (
    <div className={`border rounded-xl p-4 transition-colors animate-fade-up ${c.bg}`}>
      <div className="flex items-start gap-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${c.iconBg}`}>
          <Icon size={16} className={c.iconColor} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <p className={`text-sm font-semibold font-display ${c.titleColor}`}>
                {alerta.producto_nombre}
              </p>
              <span className="text-xs text-slate-600 font-mono">{alerta.producto_codigo}</span>
              <AlertaBadge tipo={alerta.tipo} />
            </div>
            <span className="text-[10px] text-slate-600 flex-shrink-0">{tiempoRelativo(alerta.creado_en)}</span>
          </div>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{alerta.mensaje}</p>

          {/* Datos adicionales */}
          <div className="flex flex-wrap gap-4 mt-3">
            <div>
              <p className="text-[10px] text-slate-600 uppercase tracking-wider">Stock actual</p>
              <p className="text-sm font-mono font-medium text-white mt-0.5">{alerta.stock_actual} und.</p>
            </div>
            {alerta.dias_restantes != null && (
              <div>
                <p className="text-[10px] text-slate-600 uppercase tracking-wider">Días estimados</p>
                <p className={`text-sm font-mono font-medium mt-0.5 ${
                  alerta.dias_restantes <= 3 ? 'text-red-400' :
                  alerta.dias_restantes <= 7 ? 'text-amber-400' : 'text-white'
                }`}>{alerta.dias_restantes} días</p>
              </div>
            )}
            {alerta.cantidad_sugerida > 0 && (
              <div>
                <p className="text-[10px] text-slate-600 uppercase tracking-wider">Compra sugerida</p>
                <p className="text-sm font-mono font-medium text-emerald-400 mt-0.5">{alerta.cantidad_sugerida} und.</p>
              </div>
            )}
            <div>
              <p className="text-[10px] text-slate-600 uppercase tracking-wider">Categoría</p>
              <p className="text-sm text-slate-400 mt-0.5">{alerta.categoria}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Alertas() {
  const { data: alertas, loading, usandoMock } = useData(api.getAlertas, MOCK.alertas)
  const [filtro, setFiltro] = useState('todos')

  const lista = Array.isArray(alertas) ? alertas : []
  const filtradas = filtro === 'todos' ? lista : lista.filter(a => a.tipo === filtro)

  const conteos = {
    todos:        lista.length,
    out_of_stock: lista.filter(a => a.tipo === 'out_of_stock').length,
    reposicion:   lista.filter(a => a.tipo === 'reposicion').length,
    no_comprar:   lista.filter(a => a.tipo === 'no_comprar').length,
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-white">Alertas del sistema</h1>
        <p className="text-slate-500 text-sm mt-1">
          Generadas automáticamente por el análisis predictivo semanal
        </p>
      </div>

      {usandoMock && <MockBanner />}

      {/* Leyenda de tipos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={14} className="text-red-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-red-400">Sin stock pronto</p>
            <p className="text-[10px] text-slate-500 mt-0.5">El producto se agotará en &lt;2 semanas al ritmo actual</p>
          </div>
        </div>
        <div className="card p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center flex-shrink-0">
            <ShoppingCart size={14} className="text-amber-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-400">Reponer stock</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Stock actual debajo del mínimo de seguridad</p>
          </div>
        </div>
        <div className="card p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center flex-shrink-0">
            <Ban size={14} className="text-blue-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-blue-400">No comprar</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Baja rotación + exceso de stock. Criterio invertido.</p>
          </div>
        </div>
      </div>

      {/* Tabs de filtro */}
      <div className="flex gap-1.5 flex-wrap">
        {TIPOS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setFiltro(key)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              filtro === key
                ? 'bg-brand-600 text-white'
                : 'bg-[#181c27] border border-[#262d3f] text-slate-400 hover:text-white'
            }`}
          >
            <Icon size={11} />
            {label}
            {conteos[key] > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                filtro === key ? 'bg-white/20 text-white' : 'bg-[#262d3f] text-slate-400'
              }`}>
                {conteos[key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Lista de alertas */}
      {filtradas.length === 0 ? (
        <div className="card py-16 text-center">
          <Check size={32} className="mx-auto text-emerald-500 mb-3 opacity-60" />
          <p className="text-slate-400 font-medium">Sin alertas activas</p>
          <p className="text-slate-600 text-sm mt-1">
            {filtro === 'todos'
              ? 'El inventario está en buen estado'
              : `No hay alertas de tipo "${TIPOS.find(t => t.key === filtro)?.label}"`
            }
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtradas.map(a => <AlertaCard key={a.id} alerta={a} />)}
        </div>
      )}

      {/* Nota sobre el cron */}
      <div className="text-center py-2">
        <p className="text-xs text-slate-600">
          El análisis predictivo se ejecuta automáticamente cada <strong className="text-slate-500">lunes a las 6:00 AM</strong> vía n8n Cron.
          Las alertas anteriores se marcan como resueltas automáticamente.
        </p>
      </div>
    </div>
  )
}
