const N8N_URL = import.meta.env.VITE_N8N_URL || 'http://localhost:5678'

// En desarrollo, el proxy de vite redirige /webhook → n8n
// En producción, usar la URL de n8n directamente
const BASE = import.meta.env.DEV ? '' : N8N_URL

async function fetchAPI(path, options = {}) {
  const url = `${BASE}/webhook${path}`
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`)
  return res.json()
}

export const api = {
  // Dashboard KPIs
  getDashboard: () => fetchAPI('/dashboard'),

  // Productos
  getProductos: () => fetchAPI('/productos'),

  // Alertas
  getAlertas: () => fetchAPI('/alertas'),

  // Predicción semanal de un producto
  getPrediccion: (id) => fetchAPI(`/prediccion/${id}`),

  // Registrar movimiento (entrada/salida)
  registrarMovimiento: (data) =>
    fetchAPI('/movimiento', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

// ──────────────────────────────────────────────
// DATOS MOCK para cuando n8n no está disponible
// ──────────────────────────────────────────────
export const MOCK = {
  dashboard: {
    kpis: [{
      total_productos: 10,
      alertas_criticas: 3,
      alertas_reposicion: 2,
      alertas_no_comprar: 2,
      movimientos_semana: 47,
      valor_inventario: 4280.50,
    }],
    productos_criticos: [
      { id: 7, nombre: 'Detergente Líquido 1L', codigo: 'LIM-001', stock_actual: 3, stock_minimo: 15, stock_maximo: 100, porcentaje_stock: 3, estado: 'critico', categoria: 'Limpieza' },
      { id: 5, nombre: 'Arroz Flor 25kg', codigo: 'GRA-001', stock_actual: 6, stock_minimo: 15, stock_maximo: 100, porcentaje_stock: 6, estado: 'critico', categoria: 'Granos' },
      { id: 3, nombre: 'Leche Entera 1L', codigo: 'LAC-001', stock_actual: 8, stock_minimo: 25, stock_maximo: 150, porcentaje_stock: 5.3, estado: 'critico', categoria: 'Lácteos' },
      { id: 2, nombre: 'Jugo de Naranja 1L', codigo: 'BEB-002', stock_actual: 12, stock_minimo: 20, stock_maximo: 200, porcentaje_stock: 6, estado: 'bajo', categoria: 'Bebidas' },
      { id: 10, nombre: 'Galletas Soda x12', codigo: 'SNA-002', stock_actual: 18, stock_minimo: 15, stock_maximo: 120, porcentaje_stock: 15, estado: 'normal', categoria: 'Snacks' },
    ]
  },
  productos: [
    { id: 1,  nombre: 'Agua Purificada 500ml', codigo: 'BEB-001', stock_actual: 45, stock_minimo: 30, stock_maximo: 300, unidad: 'unidad', precio_unitario: 0.35, categoria: 'Bebidas', estado: 'normal', salidas_semana_actual: 25, salidas_semana_anterior: 22 },
    { id: 2,  nombre: 'Jugo de Naranja 1L', codigo: 'BEB-002', stock_actual: 12, stock_minimo: 20, stock_maximo: 200, unidad: 'unidad', precio_unitario: 1.50, categoria: 'Bebidas', estado: 'bajo', salidas_semana_actual: 18, salidas_semana_anterior: 15 },
    { id: 3,  nombre: 'Leche Entera 1L', codigo: 'LAC-001', stock_actual: 8, stock_minimo: 25, stock_maximo: 150, unidad: 'unidad', precio_unitario: 0.95, categoria: 'Lácteos', estado: 'critico', salidas_semana_actual: 22, salidas_semana_anterior: 20 },
    { id: 4,  nombre: 'Queso Fresco 500g', codigo: 'LAC-002', stock_actual: 95, stock_minimo: 10, stock_maximo: 80, unidad: 'unidad', precio_unitario: 2.40, categoria: 'Lácteos', estado: 'normal', salidas_semana_actual: 4, salidas_semana_anterior: 3 },
    { id: 5,  nombre: 'Arroz Flor 25kg', codigo: 'GRA-001', stock_actual: 6, stock_minimo: 15, stock_maximo: 100, unidad: 'saco', precio_unitario: 22.00, categoria: 'Granos', estado: 'critico', salidas_semana_actual: 12, salidas_semana_anterior: 10 },
    { id: 6,  nombre: 'Fréjol Rojo 1kg', codigo: 'GRA-002', stock_actual: 78, stock_minimo: 20, stock_maximo: 200, unidad: 'unidad', precio_unitario: 1.80, categoria: 'Granos', estado: 'normal', salidas_semana_actual: 3, salidas_semana_anterior: 4 },
    { id: 7,  nombre: 'Detergente Líquido 1L', codigo: 'LIM-001', stock_actual: 3, stock_minimo: 15, stock_maximo: 100, unidad: 'unidad', precio_unitario: 3.20, categoria: 'Limpieza', estado: 'critico', salidas_semana_actual: 20, salidas_semana_anterior: 18 },
    { id: 8,  nombre: 'Papel Toalla x6', codigo: 'LIM-002', stock_actual: 22, stock_minimo: 10, stock_maximo: 80, unidad: 'paquete', precio_unitario: 4.50, categoria: 'Limpieza', estado: 'normal', salidas_semana_actual: 7, salidas_semana_anterior: 8 },
    { id: 9,  nombre: 'Papas Fritas 200g', codigo: 'SNA-001', stock_actual: 55, stock_minimo: 20, stock_maximo: 150, unidad: 'unidad', precio_unitario: 1.10, categoria: 'Snacks', estado: 'normal', salidas_semana_actual: 15, salidas_semana_anterior: 17 },
    { id: 10, nombre: 'Galletas Soda x12', codigo: 'SNA-002', stock_actual: 18, stock_minimo: 15, stock_maximo: 120, unidad: 'paquete', precio_unitario: 1.75, categoria: 'Snacks', estado: 'normal', salidas_semana_actual: 10, salidas_semana_anterior: 9 },
  ],
  alertas: [
    { id: 1, tipo: 'out_of_stock', nivel: 'danger', mensaje: 'Leche Entera 1L alcanzará stock crítico en menos de 1 semana. Consumo promedio: 22 und/semana.', stock_actual: 8, dias_restantes: 3, cantidad_sugerida: 50, producto_nombre: 'Leche Entera 1L', producto_codigo: 'LAC-001', categoria: 'Lácteos', creado_en: new Date().toISOString() },
    { id: 2, tipo: 'out_of_stock', nivel: 'danger', mensaje: 'Arroz Flor 25kg en nivel crítico. Stock actual cubre menos de 4 días al ritmo actual.', stock_actual: 6, dias_restantes: 4, cantidad_sugerida: 40, producto_nombre: 'Arroz Flor 25kg', producto_codigo: 'GRA-001', categoria: 'Granos', creado_en: new Date().toISOString() },
    { id: 3, tipo: 'reposicion', nivel: 'warning', mensaje: 'Detergente Líquido 1L por debajo del mínimo. Se recomienda reponer antes del fin de semana.', stock_actual: 3, dias_restantes: 2, cantidad_sugerida: 30, producto_nombre: 'Detergente Líquido 1L', producto_codigo: 'LIM-001', categoria: 'Limpieza', creado_en: new Date().toISOString() },
    { id: 4, tipo: 'reposicion', nivel: 'warning', mensaje: 'Jugo de Naranja 1L bajó del stock mínimo (20 und). Pedir al menos 60 unidades.', stock_actual: 12, dias_restantes: 5, cantidad_sugerida: 60, producto_nombre: 'Jugo de Naranja 1L', producto_codigo: 'BEB-002', categoria: 'Bebidas', creado_en: new Date().toISOString() },
    { id: 5, tipo: 'no_comprar', nivel: 'info', mensaje: 'Queso Fresco 500g tiene baja rotación (< 5 und/semana). Evitar compra hasta reducir stock actual.', stock_actual: 95, dias_restantes: null, cantidad_sugerida: 0, producto_nombre: 'Queso Fresco 500g', producto_codigo: 'LAC-002', categoria: 'Lácteos', creado_en: new Date().toISOString() },
    { id: 6, tipo: 'no_comprar', nivel: 'info', mensaje: 'Fréjol Rojo 1kg con rotación mínima en las últimas 3 semanas. No reponer por ahora.', stock_actual: 78, dias_restantes: null, cantidad_sugerida: 0, producto_nombre: 'Fréjol Rojo 1kg', producto_codigo: 'GRA-002', categoria: 'Granos', creado_en: new Date().toISOString() },
  ],
  prediccion: (id) => ({
    prediccion: {
      id, nombre: 'Leche Entera 1L', stock_actual: 8, stock_minimo: 25,
      promedio_salidas_semanal: 22, semanas_restantes: 0.4,
      stock_en_2_semanas: 0, stock_en_4_semanas: 0,
      prediccion_estado: 'out_of_stock', cantidad_recomendada_compra: 106,
    },
    historico_semanal: [
      { semana: '2025-04-28', salidas: 19, entradas: 50, promedio_movil: 19 },
      { semana: '2025-05-05', salidas: 23, entradas: 0,  promedio_movil: 21 },
      { semana: '2025-05-12', salidas: 20, entradas: 0,  promedio_movil: 20.7 },
      { semana: '2025-05-19', salidas: 25, entradas: 60, promedio_movil: 21.8 },
      { semana: '2025-05-26', salidas: 18, entradas: 0,  promedio_movil: 21.5 },
      { semana: '2025-06-02', salidas: 24, entradas: 0,  promedio_movil: 21.8 },
      { semana: '2025-06-09', salidas: 21, entradas: 0,  promedio_movil: 22 },
      { semana: '2025-06-16', salidas: 22, entradas: 50, promedio_movil: 22 },
    ]
  })
}
