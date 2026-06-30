import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

// ── Barra de stock visual ──────────────────────────────────────
export function StockBar({ actual, minimo, maximo }) {
  const pct = Math.min(100, (actual / maximo) * 100)
  const pctMin = (minimo / maximo) * 100
  const color = pct < (pctMin * 0.5) ? '#ef4444'
              : pct < pctMin         ? '#f59e0b'
              : '#10b981'

  return (
    <div className="relative h-1.5 bg-[#262d3f] rounded-full overflow-visible w-full">
      {/* Línea del mínimo */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-amber-500/60 z-10 rounded-full"
        style={{ left: `${pctMin}%` }}
      />
      {/* Relleno actual */}
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  )
}

// ── Badge de estado de stock ──────────────────────────────────
export function EstadoBadge({ estado }) {
  const map = {
    agotado: 'badge-danger',
    critico: 'badge-danger',
    bajo:    'badge-warning',
    normal:  'badge-normal',
  }
  const labels = {
    agotado: 'Agotado',
    critico: 'Crítico',
    bajo:    'Bajo',
    normal:  'Normal',
  }
  return <span className={map[estado] || 'badge-normal'}>{labels[estado] || estado}</span>
}

// ── Badge de tipo de alerta ───────────────────────────────────
export function AlertaBadge({ tipo }) {
  const map = {
    out_of_stock: { cls: 'badge-danger',  label: '⚠ Sin stock pronto' },
    reposicion:   { cls: 'badge-warning', label: '↑ Reponer' },
    no_comprar:   { cls: 'badge-info',    label: '✕ No comprar' },
  }
  const { cls, label } = map[tipo] || { cls: 'badge-info', label: tipo }
  return <span className={cls}>{label}</span>
}

// ── KPI Card ──────────────────────────────────────────────────
export function KPICard({ label, value, sub, icon: Icon, color = 'brand', pulse = false }) {
  const colors = {
    brand:   'text-brand-400 bg-brand-500/10 border-brand-500/20',
    red:     'text-red-400 bg-red-500/10 border-red-500/20',
    amber:   'text-amber-400 bg-amber-500/10 border-amber-500/20',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    blue:    'text-blue-400 bg-blue-500/10 border-blue-500/20',
  }
  return (
    <div className={`card p-4 lg:p-5 animate-fade-up ${pulse ? 'pulse-danger' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider truncate">{label}</p>
          <p className="font-display text-2xl lg:text-3xl font-bold text-white mt-1 leading-none">{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-1.5">{sub}</p>}
        </div>
        {Icon && (
          <div className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
            <Icon size={16} />
          </div>
        )}
      </div>
    </div>
  )
}

// ── Tendencia semanal ─────────────────────────────────────────
export function Tendencia({ actual, anterior }) {
  if (!anterior || anterior === 0) return null
  const diff = actual - anterior
  const pct = Math.abs(Math.round((diff / anterior) * 100))
  if (diff > 0) return <span className="text-red-400 text-xs flex items-center gap-0.5"><TrendingUp size={11} />+{pct}%</span>
  if (diff < 0) return <span className="text-emerald-400 text-xs flex items-center gap-0.5"><TrendingDown size={11} />-{pct}%</span>
  return <span className="text-slate-500 text-xs flex items-center gap-0.5"><Minus size={11} />0%</span>
}

// ── Spinner ───────────────────────────────────────────────────
export function Spinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

// ── Mock Banner ───────────────────────────────────────────────
export function MockBanner() {
  return (
    <div className="mb-4 px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
      <span className="text-amber-400 text-xs">⚡</span>
      <p className="text-xs text-amber-400">
        Modo demo — n8n no detectado. Los datos son de demostración.
        Levanta el proyecto con <code className="font-mono bg-amber-500/10 px-1 rounded">docker compose up</code>
      </p>
    </div>
  )
}

// ── Sección con título ────────────────────────────────────────
export function Section({ title, subtitle, children, action }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-display font-semibold text-white text-base lg:text-lg">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}
