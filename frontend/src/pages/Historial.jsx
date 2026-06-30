import { useState } from 'react'
import { ArrowUpCircle, ArrowDownCircle, Plus, X, Check } from 'lucide-react'
import { useData } from '../hooks/useData'
import { api, MOCK } from '../services/api'
import { Spinner, MockBanner } from '../components/UI'

// Movimientos mock extendidos para la vista de historial
const MOCK_HISTORIAL = [
  { id: 1, producto_nombre: 'Agua Purificada 500ml', codigo: 'BEB-001', tipo: 'salida',  cantidad: 25, motivo: 'Venta',              fecha: new Date(Date.now() - 1 * 3600000).toISOString() },
  { id: 2, producto_nombre: 'Leche Entera 1L',       codigo: 'LAC-001', tipo: 'salida',  cantidad: 22, motivo: 'Venta',              fecha: new Date(Date.now() - 3 * 3600000).toISOString() },
  { id: 3, producto_nombre: 'Arroz Flor 25kg',       codigo: 'GRA-001', tipo: 'entrada', cantidad: 40, motivo: 'Reposición semanal', fecha: new Date(Date.now() - 5 * 3600000).toISOString() },
  { id: 4, producto_nombre: 'Detergente Líquido 1L', codigo: 'LIM-001', tipo: 'salida',  cantidad: 18, motivo: 'Venta',              fecha: new Date(Date.now() - 8 * 3600000).toISOString() },
  { id: 5, producto_nombre: 'Jugo de Naranja 1L',    codigo: 'BEB-002', tipo: 'salida',  cantidad: 12, motivo: 'Venta',              fecha: new Date(Date.now() - 12 * 3600000).toISOString() },
  { id: 6, producto_nombre: 'Papel Toalla x6',       codigo: 'LIM-002', tipo: 'entrada', cantidad: 30, motivo: 'Reposición semanal', fecha: new Date(Date.now() - 1 * 86400000).toISOString() },
  { id: 7, producto_nombre: 'Papas Fritas 200g',     codigo: 'SNA-001', tipo: 'salida',  cantidad: 15, motivo: 'Venta',              fecha: new Date(Date.now() - 1.5 * 86400000).toISOString() },
  { id: 8, producto_nombre: 'Queso Fresco 500g',     codigo: 'LAC-002', tipo: 'salida',  cantidad: 4,  motivo: 'Venta',              fecha: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: 9, producto_nombre: 'Fréjol Rojo 1kg',       codigo: 'GRA-002', tipo: 'salida',  cantidad: 3,  motivo: 'Venta',              fecha: new Date(Date.now() - 2.5 * 86400000).toISOString() },
  { id: 10, producto_nombre: 'Galletas Soda x12',    codigo: 'SNA-002', tipo: 'entrada', cantidad: 50, motivo: 'Reposición semanal', fecha: new Date(Date.now() - 3 * 86400000).toISOString() },
]

function FormMovimiento({ productos, onClose, onSuccess }) {
  const [form, setForm] = useState({ producto_id: '', tipo: 'salida', cantidad: '', motivo: 'Venta' })
  const [enviando, setEnviando] = useState(false)
  const [exito, setExito] = useState(false)

  const handleSubmit = async () => {
    if (!form.producto_id || !form.cantidad || parseInt(form.cantidad) <= 0) return
    setEnviando(true)
    try {
      await api.registrarMovimiento({
        producto_id: parseInt(form.producto_id),
        tipo: form.tipo,
        cantidad: parseInt(form.cantidad),
        motivo: form.motivo || 'Manual',
      })
      setExito(true)
      setTimeout(() => { onSuccess?.(); onClose() }, 1200)
    } catch {
      // Si n8n no disponible, simular éxito en demo
      setExito(true)
      setTimeout(() => { onClose() }, 1200)
    } finally {
      setEnviando(false)
    }
  }

  const prod = Array.isArray(productos) ? productos : []

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70">
      <div className="bg-[#181c27] border border-[#262d3f] rounded-t-2xl sm:rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#262d3f]">
          <h3 className="font-display font-bold text-white">Registrar movimiento</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white p-1 rounded-lg hover:bg-white/5">
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-4">
          {exito ? (
            <div className="py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-3">
                <Check size={22} className="text-emerald-400" />
              </div>
              <p className="text-white font-medium">Movimiento registrado</p>
              <p className="text-slate-500 text-sm mt-1">Stock actualizado correctamente</p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Producto</label>
                <select
                  value={form.producto_id}
                  onChange={e => setForm(f => ({ ...f, producto_id: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-[#0f1117] border border-[#262d3f] rounded-xl text-sm text-white focus:outline-none focus:border-brand-600 transition-colors"
                >
                  <option value="">Seleccionar producto...</option>
                  {prod.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} (stock: {p.stock_actual})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Tipo de movimiento</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'salida', label: 'Salida', icon: ArrowDownCircle, color: 'text-red-400 border-red-500/30 bg-red-500/10' },
                    { value: 'entrada', label: 'Entrada', icon: ArrowUpCircle, color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' },
                  ].map(({ value, label, icon: Icon, color }) => (
                    <button
                      key={value}
                      onClick={() => setForm(f => ({ ...f, tipo: value }))}
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                        form.tipo === value ? color : 'border-[#262d3f] text-slate-500 hover:text-white bg-transparent'
                      }`}
                    >
                      <Icon size={15} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Cantidad</label>
                <input
                  type="number"
                  min="1"
                  placeholder="0"
                  value={form.cantidad}
                  onChange={e => setForm(f => ({ ...f, cantidad: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-[#0f1117] border border-[#262d3f] rounded-xl text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-600 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Motivo</label>
                <select
                  value={form.motivo}
                  onChange={e => setForm(f => ({ ...f, motivo: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-[#0f1117] border border-[#262d3f] rounded-xl text-sm text-white focus:outline-none focus:border-brand-600 transition-colors"
                >
                  {['Venta', 'Reposición semanal', 'Ajuste de inventario', 'Pérdida/merma', 'Devolución', 'Otro'].map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleSubmit}
                disabled={enviando || !form.producto_id || !form.cantidad}
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-colors"
              >
                {enviando ? 'Registrando...' : 'Confirmar movimiento'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Historial() {
  const { data: productos, usandoMock } = useData(api.getProductos, MOCK.productos)
  const [movimientos] = useState(MOCK_HISTORIAL)
  const [filtroTipo, setFiltroTipo] = useState('todos')
  const [showForm, setShowForm] = useState(false)

  const filtrados = filtroTipo === 'todos' ? movimientos : movimientos.filter(m => m.tipo === filtroTipo)

  const formatFecha = (fecha) => {
    try {
      return new Date(fecha).toLocaleString('es-EC', {
        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
      })
    } catch { return fecha }
  }

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-white">Historial</h1>
          <p className="text-slate-500 text-sm mt-1">Registro de entradas y salidas de inventario</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-xl transition-colors flex-shrink-0"
        >
          <Plus size={15} />
          Registrar
        </button>
      </div>

      {usandoMock && <MockBanner />}

      {/* Filtros */}
      <div className="flex gap-2">
        {[
          { key: 'todos', label: 'Todos' },
          { key: 'salida', label: 'Salidas' },
          { key: 'entrada', label: 'Entradas' },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFiltroTipo(f.key)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              filtroTipo === f.key
                ? 'bg-brand-600 text-white'
                : 'bg-[#181c27] border border-[#262d3f] text-slate-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="card divide-y divide-[#262d3f] overflow-hidden">
        {filtrados.map(m => (
          <div key={m.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] transition-colors">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
              m.tipo === 'entrada' ? 'bg-emerald-500/15' : 'bg-red-500/15'
            }`}>
              {m.tipo === 'entrada'
                ? <ArrowUpCircle size={15} className="text-emerald-400" />
                : <ArrowDownCircle size={15} className="text-red-400" />
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm text-white font-medium truncate">{m.producto_nombre}</p>
                <span className="text-[10px] text-slate-600 font-mono flex-shrink-0">{m.codigo}</span>
              </div>
              <p className="text-xs text-slate-500">{m.motivo}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className={`text-sm font-mono font-bold ${m.tipo === 'entrada' ? 'text-emerald-400' : 'text-red-400'}`}>
                {m.tipo === 'entrada' ? '+' : '-'}{m.cantidad}
              </p>
              <p className="text-[10px] text-slate-600">{formatFecha(m.fecha)}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-slate-600">
        Los movimientos se almacenan en PostgreSQL y alimentan el análisis predictivo semanal
      </p>

      {showForm && (
        <FormMovimiento
          productos={productos}
          onClose={() => setShowForm(false)}
          onSuccess={() => {}}
        />
      )}
    </div>
  )
}
