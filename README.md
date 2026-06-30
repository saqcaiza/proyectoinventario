# 📦 StockSense — Sistema Predictivo de Inventario

Sistema de inventario con análisis predictivo semanal, construido con React + n8n + PostgreSQL.

---

## 🚀 Levantar el proyecto

### Prerequisito: Docker Desktop instalado

```bash
# Clonar / copiar el proyecto y entrar a la carpeta
cd inventario-predictivo

# Levantar todo con un solo comando
docker compose up -d

# Ver logs
docker compose logs -f
```

### Accesos
| Servicio | URL |
|----------|-----|
| **Frontend** | http://localhost:3000 |
| **n8n** | http://localhost:5678 |
| **PostgreSQL** | localhost:5432 |

---

## ⚙️ Configurar n8n (primera vez)

1. Abrir http://localhost:5678
2. Crear cuenta de administrador
3. Ir a **Credentials** → **Add Credential** → **PostgreSQL**
   - Host: `postgres`
   - Port: `5432`
   - Database: `inventario`
   - User: `admin`
   - Password: `secret123`
4. Ir a **Workflows** → **Import from file** → seleccionar `n8n-workflows/workflows.json`
5. Importar y activar cada workflow (especialmente el Cron del lunes)

---

## 📡 Endpoints disponibles (webhooks n8n)

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/webhook/dashboard` | KPIs generales |
| GET | `/webhook/productos` | Lista de productos |
| GET | `/webhook/alertas` | Alertas activas |
| GET | `/webhook/prediccion/:id` | Predicción semanal de un producto |
| POST | `/webhook/movimiento` | Registrar entrada/salida |

### Ejemplo de registro de movimiento:
```json
POST /webhook/movimiento
{
  "producto_id": 3,
  "tipo": "salida",
  "cantidad": 10,
  "motivo": "Venta"
}
```

---

## 🔔 Sistema de alertas predictivas

El análisis se ejecuta **automáticamente cada lunes a las 6:00 AM** (workflow 05 de n8n).

### Alerta 1 — Sin stock pronto (out_of_stock)
- Criterio: el stock actual cubrirá menos de **2 semanas** al ritmo de consumo actual
- Cálculo: `stock_actual / promedio_salidas_semanal < 2`
- Nivel: 🔴 Danger

### Alerta 2 — Reponer (reposicion)
- Criterio: `stock_actual < stock_minimo`
- Incluye cantidad sugerida: `promedio_semanal × 4 semanas × 1.2 (buffer)`
- Nivel: 🟡 Warning

### Alerta 3 — No comprar (no_comprar)
- Criterio inverso: `stock_actual > 70% del máximo` Y `rotación < 5 und/semana`
- Evita sobrestock de productos de baja rotación
- Nivel: 🔵 Info

---

## 🗃️ Estructura del proyecto

```
inventario-predictivo/
├── docker-compose.yml          # Orquestación completa
├── db/
│   └── init.sql                # Schema + datos de prueba
├── n8n-workflows/
│   └── workflows.json          # 6 workflows exportables
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── services/api.js     # Conexión a n8n + datos mock
        ├── hooks/useData.js    # Fetch con fallback a mock
        ├── components/
        │   ├── Layout.jsx      # Sidebar responsive
        │   └── UI.jsx          # Componentes reutilizables
        └── pages/
            ├── Dashboard.jsx   # KPIs + gráfico
            ├── Productos.jsx   # Tabla + modal predicción
            ├── Alertas.jsx     # Los 3 tipos de alertas
            └── Historial.jsx   # Movimientos + formulario
```

---

## 🌐 Deploy en Contabo (Traefik)

Agregar al `docker-compose.yml` las etiquetas de Traefik:

```yaml
services:
  frontend:
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.inventario.rule=Host(`inventario.tudominio.com`)"
      - "traefik.http.services.inventario.loadbalancer.server.port=3000"
  n8n:
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.n8n.rule=Host(`n8n.tudominio.com`)"
      - "traefik.http.services.n8n.loadbalancer.server.port=5678"
```

---

## 👥 Equipo
- Steeven Acaiza
- Michael De La Torre
