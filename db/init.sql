-- ============================================
-- SISTEMA PREDICTIVO DE INVENTARIO
-- Base de datos: inventario
-- ============================================

-- Crear base de datos para n8n si no existe
SELECT 'CREATE DATABASE n8n_data OWNER admin'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'n8n_data')\gexec

-- ============================================
-- TABLAS PRINCIPALES
-- ============================================

CREATE TABLE IF NOT EXISTS categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  descripcion TEXT,
  creado_en TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS productos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  codigo VARCHAR(50) UNIQUE,
  categoria_id INT REFERENCES categorias(id),
  stock_actual INT NOT NULL DEFAULT 0,
  stock_minimo INT NOT NULL DEFAULT 10,
  stock_maximo INT NOT NULL DEFAULT 500,
  unidad VARCHAR(20) DEFAULT 'unidad',
  precio_unitario DECIMAL(10,2) DEFAULT 0,
  activo BOOLEAN DEFAULT TRUE,
  creado_en TIMESTAMP DEFAULT NOW(),
  actualizado_en TIMESTAMP DEFAULT NOW()
);

-- Histórico de movimientos (clave para análisis semanal)
CREATE TABLE IF NOT EXISTS movimientos (
  id SERIAL PRIMARY KEY,
  producto_id INT NOT NULL REFERENCES productos(id),
  tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('entrada', 'salida')),
  cantidad INT NOT NULL CHECK (cantidad > 0),
  motivo VARCHAR(100),
  referencia VARCHAR(100),
  fecha TIMESTAMP DEFAULT NOW(),
  registrado_por VARCHAR(80) DEFAULT 'sistema'
);

-- Alertas generadas por el sistema predictivo
CREATE TABLE IF NOT EXISTS alertas (
  id SERIAL PRIMARY KEY,
  producto_id INT NOT NULL REFERENCES productos(id),
  tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('out_of_stock', 'reposicion', 'no_comprar')),
  nivel VARCHAR(10) NOT NULL DEFAULT 'info' CHECK (nivel IN ('info', 'warning', 'danger')),
  mensaje TEXT NOT NULL,
  stock_actual INT,
  stock_proyectado INT,
  dias_restantes INT,
  cantidad_sugerida INT,
  semana_analisis DATE,
  visto BOOLEAN DEFAULT FALSE,
  resuelto BOOLEAN DEFAULT FALSE,
  creado_en TIMESTAMP DEFAULT NOW()
);

-- Vista semanal de consumo por producto
CREATE TABLE IF NOT EXISTS resumen_semanal (
  id SERIAL PRIMARY KEY,
  producto_id INT NOT NULL REFERENCES productos(id),
  semana_inicio DATE NOT NULL,
  semana_fin DATE NOT NULL,
  total_entradas INT DEFAULT 0,
  total_salidas INT DEFAULT 0,
  stock_inicio INT DEFAULT 0,
  stock_fin INT DEFAULT 0,
  rotacion_porcentaje DECIMAL(5,2) DEFAULT 0,
  creado_en TIMESTAMP DEFAULT NOW(),
  UNIQUE(producto_id, semana_inicio)
);

-- ============================================
-- ÍNDICES PARA PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_movimientos_producto_fecha ON movimientos(producto_id, fecha DESC);
CREATE INDEX IF NOT EXISTS idx_movimientos_fecha ON movimientos(fecha DESC);
CREATE INDEX IF NOT EXISTS idx_alertas_tipo ON alertas(tipo, visto);
CREATE INDEX IF NOT EXISTS idx_alertas_producto ON alertas(producto_id, creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_resumen_semana ON resumen_semanal(semana_inicio DESC);

-- ============================================
-- FUNCIÓN: Calcular predicción semanal
-- ============================================

CREATE OR REPLACE FUNCTION calcular_prediccion_semanal(p_producto_id INT)
RETURNS TABLE(
  promedio_salidas_semanal DECIMAL,
  semanas_restantes DECIMAL,
  stock_en_4_semanas INT,
  porcentaje_restante DECIMAL
) AS $$
DECLARE
  v_stock_actual INT;
  v_promedio DECIMAL;
BEGIN
  -- Stock actual
  SELECT stock_actual INTO v_stock_actual
  FROM productos WHERE id = p_producto_id;

  -- Promedio de salidas por semana (últimas 8 semanas)
  SELECT COALESCE(AVG(salidas_semana), 0) INTO v_promedio
  FROM (
    SELECT
      DATE_TRUNC('week', fecha) as semana,
      SUM(cantidad) as salidas_semana
    FROM movimientos
    WHERE producto_id = p_producto_id
      AND tipo = 'salida'
      AND fecha >= NOW() - INTERVAL '8 weeks'
    GROUP BY DATE_TRUNC('week', fecha)
  ) sub;

  RETURN QUERY SELECT
    v_promedio,
    CASE WHEN v_promedio > 0 THEN ROUND(v_stock_actual / v_promedio, 1) ELSE 99 END,
    GREATEST(0, v_stock_actual - (v_promedio * 4)::INT),
    CASE WHEN v_stock_actual > 0
         THEN ROUND(((v_stock_actual - v_promedio * 4) / NULLIF(v_stock_actual, 0)) * 100, 1)
         ELSE 0 END;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- DATOS DE PRUEBA
-- ============================================

INSERT INTO categorias (nombre, descripcion) VALUES
  ('Bebidas', 'Jugos, aguas, gaseosas y similares'),
  ('Lácteos', 'Leches, quesos, yogures'),
  ('Granos', 'Arroz, fréjol, lentejas, maíz'),
  ('Limpieza', 'Detergentes, desinfectantes, esponjas'),
  ('Snacks', 'Papas fritas, galletas, golosinas')
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, codigo, categoria_id, stock_actual, stock_minimo, stock_maximo, unidad, precio_unitario) VALUES
  ('Agua Purificada 500ml', 'BEB-001', 1, 45, 30, 300, 'unidad', 0.35),
  ('Jugo de Naranja 1L', 'BEB-002', 1, 12, 20, 200, 'unidad', 1.50),
  ('Leche Entera 1L', 'LAC-001', 2, 8, 25, 150, 'unidad', 0.95),
  ('Queso Fresco 500g', 'LAC-002', 2, 95, 10, 80, 'unidad', 2.40),
  ('Arroz Flor 25kg', 'GRA-001', 3, 6, 15, 100, 'saco', 22.00),
  ('Fréjol Rojo 1kg', 'GRA-002', 3, 78, 20, 200, 'unidad', 1.80),
  ('Detergente Líquido 1L', 'LIM-001', 4, 3, 15, 100, 'unidad', 3.20),
  ('Papel Toalla x6', 'LIM-002', 4, 22, 10, 80, 'paquete', 4.50),
  ('Papas Fritas 200g', 'SNA-001', 5, 55, 20, 150, 'unidad', 1.10),
  ('Galletas Soda x12', 'SNA-002', 5, 18, 15, 120, 'paquete', 1.75)
ON CONFLICT DO NOTHING;

-- Histórico de movimientos: últimas 10 semanas con variabilidad realista
DO $$
DECLARE
  semana_offset INT;
  prod RECORD;
  salidas_base INT;
  variacion INT;
BEGIN
  FOR semana_offset IN 0..9 LOOP
    FOR prod IN SELECT id FROM productos LOOP
      -- Entradas cada 2-3 semanas
      IF semana_offset % 3 = 0 THEN
        INSERT INTO movimientos (producto_id, tipo, cantidad, motivo, fecha)
        VALUES (
          prod.id,
          'entrada',
          (30 + floor(random() * 50))::INT,
          'Reposición semanal',
          NOW() - (semana_offset || ' weeks')::INTERVAL + (floor(random() * 3) || ' days')::INTERVAL
        );
      END IF;

      -- Salidas semanales con variación ±30%
      salidas_base := CASE prod.id
        WHEN 1 THEN 25 WHEN 2 THEN 18 WHEN 3 THEN 22
        WHEN 4 THEN 5  WHEN 5 THEN 12 WHEN 6 THEN 8
        WHEN 7 THEN 20 WHEN 8 THEN 7  WHEN 9 THEN 15
        WHEN 10 THEN 10 ELSE 10
      END;
      variacion := (salidas_base * 0.3 * (random() - 0.5))::INT;

      -- 3-5 salidas por semana distribuidas
      INSERT INTO movimientos (producto_id, tipo, cantidad, motivo, fecha)
      VALUES (
        prod.id,
        'salida',
        GREATEST(1, salidas_base + variacion),
        'Venta',
        NOW() - (semana_offset || ' weeks')::INTERVAL + (floor(random() * 5) || ' days')::INTERVAL
      );

      INSERT INTO movimientos (producto_id, tipo, cantidad, motivo, fecha)
      VALUES (
        prod.id,
        'salida',
        GREATEST(1, (salidas_base * 0.6 + variacion * 0.5)::INT),
        'Venta',
        NOW() - (semana_offset || ' weeks')::INTERVAL + ((floor(random() * 5) + 2) || ' days')::INTERVAL
      );
    END LOOP;
  END LOOP;
END $$;

-- ============================================
-- ALERTAS INICIALES PARA DEMO
-- ============================================

INSERT INTO alertas (producto_id, tipo, nivel, mensaje, stock_actual, stock_proyectado, dias_restantes, cantidad_sugerida, semana_analisis)
VALUES
  (3, 'out_of_stock', 'danger', 'Leche Entera 1L alcanzará stock crítico en menos de 1 semana. Consumo promedio: 22 und/semana.', 8, 0, 3, 50, DATE_TRUNC('week', NOW())::DATE),
  (5, 'out_of_stock', 'danger', 'Arroz Flor 25kg en nivel crítico. Stock actual cubre menos de 4 días al ritmo actual.', 6, 0, 4, 40, DATE_TRUNC('week', NOW())::DATE),
  (7, 'reposicion', 'warning', 'Detergente Líquido 1L por debajo del mínimo. Se recomienda reponer antes del fin de semana.', 3, 0, 2, 30, DATE_TRUNC('week', NOW())::DATE),
  (2, 'reposicion', 'warning', 'Jugo de Naranja 1L bajó del stock mínimo (20 und). Pedir al menos 60 unidades.', 12, 5, 5, 60, DATE_TRUNC('week', NOW())::DATE),
  (4, 'no_comprar', 'info', 'Queso Fresco 500g tiene baja rotación (< 5 und/semana). Evitar compra hasta reducir stock actual.', 95, 80, 99, 0, DATE_TRUNC('week', NOW())::DATE),
  (6, 'no_comprar', 'info', 'Fréjol Rojo 1kg con rotación mínima en las últimas 3 semanas. No reponer por ahora.', 78, 65, 99, 0, DATE_TRUNC('week', NOW())::DATE)
ON CONFLICT DO NOTHING;
