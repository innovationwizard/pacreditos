# Puerta Abierta — Panel de Creditos

Dashboard de analisis y visualizacion para el departamento de Creditos de **PUERTA ABIERTA**. Consolida la informacion de tres desarrollos residenciales (Benestare, Bosques Las Tapias, Boulevard 5) en una interfaz ejecutiva diseñada para la toma de decisiones a nivel operativo y de alta direccion.

---

## Tabla de contenidos

- [Descripcion general](#descripcion-general)
- [Proyectos cubiertos](#proyectos-cubiertos)
- [Vistas del dashboard](#vistas-del-dashboard)
- [Fuentes de datos](#fuentes-de-datos)
- [Logica de estados](#logica-de-estados)
- [Metricas y KPIs](#metricas-y-kpis)
- [Arquitectura del proyecto](#arquitectura-del-proyecto)
- [Instalacion y ejecucion](#instalacion-y-ejecucion)
- [Stack tecnologico](#stack-tecnologico)
- [Estructura de archivos](#estructura-de-archivos)
- [Tema visual](#tema-visual)
- [Datos y extraccion](#datos-y-extraccion)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Actualizacion de datos](#actualizacion-de-datos)

---

## Descripcion general

Este dashboard presenta un portafolio consolidado de **730 unidades habitacionales** distribuidas en tres proyectos de desarrollo inmobiliario en Guatemala. La informacion proviene directamente de las hojas de calculo de seguimiento de creditos bancarios (archivos SSOT — Single Source of Truth).

La aplicacion ofrece:

- **Vista de portafolio consolidado** para directivos de alto nivel
- **Vistas detalladas por proyecto** con tablas filtrables y ordenables a nivel de unidad
- **Comparativa entre proyectos** con radar chart y metricas lado a lado
- **Analisis de rendimiento del equipo de ventas** con leaderboard y graficos de distribucion

Moneda: **GTQ (Quetzales guatemaltecos)**

---

## Proyectos cubiertos

| Proyecto | Torres | Unidades | Entrega | Datos al |
|---|---|---|---|---|
| **Benestare** | Torre A, Torre B, Torre C | 198 | Enero 2027 | Torre A: jul. 2025, Torres B/C: dic. 2025 |
| **Bosques Las Tapias** | Torre B, Torre C | 234 | — | feb. 2026 |
| **Boulevard 5** | (torre unica) | 298 | — | feb. 2026 |

### Benestare
Tres torres residenciales con modelos A (34 m2, 1 hab.), B (47 m2, 3 hab.) y C (47 m2, 3 hab.) en la Torre B, y modelos similares en Torres A y C. Absorcion del 86.4%. Las hojas individuales por torre (Torre A jul'25, Torre B dic'25, Torre C dic'25) son la fuente autoritativa — no la hoja resumen "BENESTARE".

### Bosques Las Tapias
Dos torres. La **Torre B tiene 117 unidades sin datos de clientes** en la hoja de calculo — solo contiene la estructura de precios de lista. Esto se refleja fielmente como 117 unidades DISPONIBLE. La Torre C tiene ventas activas con 15 unidades vendidas y 35 reservadas.

### Boulevard 5
El proyecto mas maduro con 97.3% de absorcion (168 vendidos, 122 reservados, 8 disponibles). Incluye integracion con Pipedrive CRM (columna "TRATO EN PIPEDRIVE"). El archivo Excel requiere parsing especial via zipfile+XML debido a errores de filtro XML que impiden usar openpyxl directamente.

---

## Vistas del dashboard

### 1. Portafolio
Vista ejecutiva consolidada. Diseñada para C-level y directivos.

- **4 KPIs principales**: Total unidades, tasa de absorcion, valor vendido, unidades disponibles
- **Tarjetas de resumen por proyecto**: Barra de progreso con proporcion vendido/reservado/disponible, metricas clave, tasa de absorcion individual
- **Grafico de dona**: Distribucion global de estados (VENDIDO / RESERVADO / DISPONIBLE)
- **Grafico de barras apiladas**: Estado por proyecto
- **Valor de inventario**: Barras horizontales comparando valor total por proyecto
- **Fuentes de ingreso**: Distribucion de tipos de ingreso del comprador (Relacion Dependencia, Negocio Propio, FHA, Economia Informal, Servicios Profesionales)

### 2. Benestare / Bosques Las Tapias / Boulevard 5
Vista detallada por proyecto. Diseñada para nivel operativo.

- **6 KPIs**: Total, vendido, reservado, disponible, tasa de absorcion, valor vendido
- **Desglose por torre**: Tarjeta individual con barra de progreso, fecha de datos, estadisticas V/R/D
- **Absorcion por nivel**: Grafico de barras apiladas mostrando la composicion de estado por piso
- **Distribucion por modelo**: Grafico agrupado con unidades por tipo de apartamento
- **Tabla de inventario completa**: Todas las unidades con columnas de apartamento, torre, modelo, nivel, area, habitaciones, estado, vendedor, cliente, precio total, enganche y financiamiento
  - Filtrable por torre y estado
  - Ordenable por cualquier columna (click en encabezado)
  - Contador de resultados filtrados
- **Rendimiento de vendedores**: Top 10 vendedores del proyecto con barras apiladas por estado

### 3. Comparativa
Vista de comparacion entre los tres proyectos.

- **Tabla comparativa**: 8 metricas lado a lado con resaltado en dorado del mejor valor por fila
- **Grafico de absorcion**: Barras agrupadas comparando conteos de vendido/reservado/disponible
- **Comparacion financiera**: Barras agrupadas con valor vendido/reservado/disponible por proyecto
- **Radar chart**: 5 dimensiones normalizadas (absorcion, % vendido, valor vendido, total unidades, disponibilidad inversa) para visualizar el perfil de cada proyecto

### 4. Equipo de Ventas
Analisis de rendimiento del equipo comercial.

- **4 KPIs**: Total vendedores, promedio unidades/vendedor, top vendedor, total unidades gestionadas
- **Leaderboard**: Tabla completa con rango, nombre, unidades (total/vendido/reservado/disponible), valor vendido, proyectos asignados
  - Top 3 con borde dorado
  - Filtrable por proyecto
- **Top 15 vendedores**: Grafico de barras horizontales apiladas por estado
- **Distribucion por vendedor**: Grafico de dona con top 8 + "Otros"
- **Rendimiento por proyecto**: Barras agrupadas mostrando top 5 vendedores por proyecto

---

## Fuentes de datos

Los datos provienen de tres archivos Excel ubicados en `ssot/`:

| Archivo | Hojas utilizadas |
|---|---|
| `Base de datos Apartamentos - Benestare a feb.'26.xlsx` | Torre A BENESTARE jul'25, Torre B benestare al 30dic'25, Torre C benestare al 30dic'25 |
| `Base de datos Apartamentos - Bosques Las Tapias a feb.'26.xlsx` | BASE DE DATOS TORRE B, BASE DE DATOS TORRE C Nueva |
| `Reporte de cumplimiento B5(Recuperado automaticamente).xlsx` | BOULEVARD 5 |

Los datos se extrajeron mediante el script `scripts/extract_data.py` y se almacenaron en `scripts/data.json`. Este JSON se convierte en el modulo `src/data/projectData.js` que alimenta toda la aplicacion.

---

## Logica de estados

Las hojas de calculo son documentacion de seguimiento de creditos bancarios. No contienen una columna explicita de "estado". La determinacion de estado se realiza asi:

| Condicion | Estado | Color |
|---|---|---|
| Campo vendedor = "disponible" o sin nombre de cliente | **DISPONIBLE** | Azul `#4A9FD4` |
| Tiene nombre de cliente pero `precioTotal` = 0 o sin datos financieros | **RESERVADO** | Ambar `#D4A84A` |
| Tiene nombre de cliente Y `precioTotal` > 0 | **VENDIDO** | Verde `#3AB893` |

**Nota importante**: El estatus VENDIDO en la realidad se activa por el deposito del credito bancario. La aproximacion anterior (cliente + precio > 0) es la mejor inferencia posible desde los datos disponibles en las hojas de calculo.

**Caso especial — BLT Torre B**: Las 117 unidades tienen estructura de precios pero cero datos de clientes. Se reflejan como DISPONIBLE porque no hay informacion que permita asignar otro estado.

---

## Metricas y KPIs

### Metricas de portafolio
- **Tasa de absorcion**: (vendido + reservado) / total. Mide el porcentaje de unidades comprometidas.
- **Valor vendido**: Suma de `precioTotal` de todas las unidades con estado VENDIDO.
- **Valor total de inventario**: Suma de `precioTotal` de todas las unidades que tienen precio asignado.

### Metricas por proyecto
- **Absorcion por nivel**: Composicion de estado por piso del edificio. Identifica patrones de venta vertical.
- **Distribucion por modelo**: Que tipos de apartamento se venden mas rapido.
- **Desglose por torre**: Rendimiento relativo de cada torre dentro del proyecto.

### Metricas de equipo
- **Unidades gestionadas por vendedor**: Total de unidades asignadas (vendidas + reservadas).
- **Valor vendido por vendedor**: Suma del precio total de las unidades vendidas por cada agente.
- **Cobertura de proyectos**: En cuantos proyectos participa cada vendedor.

### Metricas financieras
- **Enganche**: Monto de pago inicial del comprador.
- **Financiamiento**: Monto a financiar via credito bancario.
- **Fuentes de ingreso del comprador**: Relacion de dependencia, negocio propio, FHA, economia informal, servicios profesionales.

---

## Arquitectura del proyecto

Optimizado para despliegue en Vercel — la aplicacion Vite esta en la raiz del repositorio para auto-deteccion de framework.

```
pacreditos/
├── index.html                    Punto de entrada HTML
├── package.json                  Dependencias y scripts
├── vite.config.js                Configuracion de Vite
├── vercel.json                   Configuracion de despliegue Vercel
├── .gitignore                    Excluye ssot/, node_modules/, dist/
│
├── src/
│   ├── main.jsx                  Punto de entrada React
│   ├── App.jsx                   Router de tabs (6 vistas)
│   ├── index.css                 Tema global Benestare (navy/gold)
│   │
│   ├── data/
│   │   └── projectData.js        730 unidades extraidas de los 3 Excel
│   │
│   ├── utils/
│   │   ├── format.js             Formateo: fmtQ, fmtQCompact, fmtPct, fmtNum
│   │   └── dataHelpers.js        Procesamiento: computeStats, groupBy,
│   │                             getVendorStats, getStatusByLevel,
│   │                             getModelStats, getFinancingMix,
│   │                             getIncomeSourceMix
│   │
│   ├── components/
│   │   ├── Layout.jsx            Shell: header PUERTA ABIERTA + 6 tabs
│   │   ├── KpiCard.jsx           Tarjeta KPI reutilizable
│   │   ├── StatusBadge.jsx       Badge de estado (VENDIDO/RESERVADO/DISPONIBLE)
│   │   ├── ProgressBar.jsx       Barra de progreso multi-segmento
│   │   └── ChartTooltip.jsx      Tooltip personalizado para Recharts
│   │
│   └── views/
│       ├── PortfolioView.jsx     Vista ejecutiva consolidada
│       ├── ProjectView.jsx       Vista detallada por proyecto (recibe prop)
│       ├── CompareView.jsx       Comparativa lado a lado + radar
│       └── TeamView.jsx          Rendimiento del equipo de ventas
│
├── public/                       Favicon e iconos
│
├── scripts/                      Herramientas de extraccion (no se despliegan)
│   ├── extract_data.py           Script de extraccion Python
│   └── data.json                 JSON extraido intermedio
│
├── docs/                         Documentacion y referencia (no se despliegan)
│   ├── _ THESE ARE THE RULES.TXT
│   ├── _ INTENT OF THE RULES.TXT
│   └── attempts/                 Iteraciones anteriores de dashboards
│
└── ssot/                         Archivos Excel fuente — .gitignore'd (PII)
```

### Flujo de datos

```
Excel (ssot/) → scripts/extract_data.py → scripts/data.json → src/data/projectData.js → dataHelpers.js → Views
```

Los datos fluyen en una sola direccion. `projectData.js` contiene el JSON completo embebido como modulo ES. `dataHelpers.js` expone funciones puras que computan metricas sobre demanda. Los views usan `useMemo` para derivar datos reactivamente segun filtros y estado del UI.

### Despliegue en Vercel

El repositorio esta configurado para despliegue automatico en Vercel:

1. Conectar el repositorio `innovationwizard/pacreditos` en Vercel
2. Vercel detecta automaticamente Vite como framework
3. Build command: `npm run build` (configurado en `vercel.json`)
4. Output directory: `dist/`
5. SPA rewrites configurados para navegacion client-side

No se requiere configuracion adicional. Cada push a `main` dispara un despliegue automatico.

---

## Instalacion y ejecucion

### Requisitos previos
- Node.js >= 18
- npm >= 9

### Instalacion

```bash
git clone git@github.com:innovationwizard/pacreditos.git
cd pacreditos
npm install
```

### Desarrollo

```bash
npm run dev
```

Abre `http://localhost:5173` (o el puerto que Vite asigne).

### Build de produccion

```bash
npm run build
```

Genera archivos estaticos en `dist/`. Para previsualizar localmente:

```bash
npm run preview
```

### Despliegue

Push a `main` y Vercel despliega automaticamente. No se necesitan pasos manuales.

---

## Stack tecnologico

| Tecnologia | Version | Proposito |
|---|---|---|
| **Vite** | 8.x | Build tool y dev server |
| **React** | 19.x | Framework UI |
| **Recharts** | 3.x | Graficos (barras, dona, radar, pie) |
| **Lucide React** | 0.577.x | Iconografia |
| **DM Sans** | Google Fonts | Tipografia principal (sans-serif) |
| **DM Mono** | Google Fonts | Tipografia de datos numericos |

Sin dependencias de backend. Aplicacion 100% client-side.

---

## Estructura de archivos

### Componentes (`src/components/`)

| Componente | Lineas | Descripcion |
|---|---|---|
| `Layout.jsx` | 99 | Header con logo PA, nombre de empresa, badge de fecha. Navegacion con 6 tabs (Portafolio, Benestare, Bosques Las Tapias, Boulevard 5, Comparativa, Equipo de Ventas). Sticky header. |
| `KpiCard.jsx` | 12 | Tarjeta con label, valor (fuente monoespaciada), subtexto y borde de color opcional. |
| `StatusBadge.jsx` | 6 | Pill badge coloreado por estado. |
| `ProgressBar.jsx` | 13 | Barra horizontal con tres segmentos proporcionales (verde/ambar/azul). |
| `ChartTooltip.jsx` | 26 | Tooltip para Recharts con tema navy/gold, soporte para formato moneda o numerico. |

### Vistas (`src/views/`)

| Vista | Lineas | Descripcion |
|---|---|---|
| `PortfolioView.jsx` | 245 | 4 KPIs, 3 tarjetas de proyecto, 2 graficos de estado, 2 graficos financieros. |
| `ProjectView.jsx` | 345 | 6 KPIs, desglose por torre, absorcion por nivel, modelos, tabla completa con filtros/orden, top vendedores. Recibe `projectName` como prop — una sola implementacion para los 3 proyectos. |
| `CompareView.jsx` | 314 | Tabla comparativa con resaltado, 2 graficos de barras agrupadas, radar chart normalizado de 5 dimensiones. |
| `TeamView.jsx` | 307 | 4 KPIs, leaderboard filtrable, barras horizontales top 15, dona de distribucion, rendimiento por proyecto. |

### Utilidades (`src/utils/`)

| Modulo | Funciones | Descripcion |
|---|---|---|
| `format.js` | `fmtQ`, `fmtQCompact`, `fmtPct`, `fmtNum` | Formateo de moneda GTQ (Q1,234,567), moneda compacta (Q1.2M), porcentaje, numeros con separador de miles. |
| `dataHelpers.js` | `getAllUnits`, `getProject`, `computeStats`, `groupBy`, `getVendorStats`, `getStatusByLevel`, `getModelStats`, `getFinancingMix`, `getIncomeSourceMix` | Funciones puras de procesamiento. Retornan arrays/objetos derivados del dataset. |

---

## Tema visual

Basado en el tema de Benestare (dark navy/gold) con la modificacion de usar **sans-serif para titulos principales** en lugar de serif.

### Paleta de colores

| Variable | Hex | Uso |
|---|---|---|
| `--navy` | `#08111F` | Fondo principal |
| `--navy2` | `#0E1E35` | Superficie (cards, header) |
| `--navy3` | `#132844` | Superficie elevada (tooltips, dropdowns) |
| `--navy4` | `#1A3558` | Bordes activos, scrollbar |
| `--gold` | `#C9A84C` | Acento principal, titulos de seccion, tab activo |
| `--gold2` | `#E8C97A` | Acento secundario |
| `--silver` | `#8A9BB0` | Texto secundario, labels, ejes de graficos |
| `--white` | `#EDF2F9` | Texto principal |
| `--green` | `#3AB893` | VENDIDO |
| `--amber` | `#D4A84A` | RESERVADO |
| `--blue` | `#4A9FD4` | DISPONIBLE |
| `--red` | `#E05C5C` | Alertas, riesgo |

### Tipografia

- **Titulos (h1-h6)**: DM Sans, sans-serif, weight 600-700
- **Cuerpo**: DM Sans, 14px base
- **Datos numericos**: DM Mono, monoespaciada (KPIs, columnas de tabla financiera)

---

## Datos y extraccion

### Script de extraccion

El script `scripts/extract_data.py` lee los 3 archivos Excel y produce `scripts/data.json`. Detalles tecnicos:

- **Benestare y BLT**: Parseados con `openpyxl` en modo `data_only=True`
- **Boulevard 5**: Parseado con `zipfile` + `xml.etree.ElementTree` debido a filtros XML invalidos que causan que openpyxl falle
- **Normalizacion de vendedores**: Unifica variantes como "Efren Sanchez" / "Efren Sanchez" y elimina sufijos "/ Traslado"

### Esquema de datos por unidad

```json
{
  "apt": "101",
  "tower": "B",
  "model": "B",
  "level": 1,
  "area": 47.0,
  "bedrooms": 3,
  "parking": 1,
  "vendor": "Pablo Marroquin",
  "client": "Nombre del Cliente",
  "status": "VENDIDO",
  "precioTotal": 503000,
  "valorInmueble": 503000,
  "enganche": 25200,
  "reserva": 1500,
  "financiamiento": 477800,
  "incomeSource": "Relacion Dependencia",
  "bank": "CHN",
  "fha": false,
  "contado": false,
  "promesaFirmada": true,
  "cuotasEnganche": 16,
  "pipedrive": null
}
```

### Resumen de datos extraidos

| Proyecto | Torre | Unidades | Vendido | Reservado | Disponible |
|---|---|---|---|---|---|
| Benestare | Torre A | 54 | 6 | 40 | 8 |
| Benestare | Torre B | 78 | 6 | 67 | 5 |
| Benestare | Torre C | 66 | 9 | 43 | 14 |
| Bosques Las Tapias | Torre B | 117 | 0 | 0 | 117 |
| Bosques Las Tapias | Torre C | 117 | 15 | 35 | 67 |
| Boulevard 5 | — | 298 | 168 | 122 | 8 |
| **Total** | | **730** | **204** | **307** | **219** |

### Metricas globales verificadas

| Metrica | Valor |
|---|---|
| Total unidades | 730 |
| Tasa de absorcion global | 70.0% |
| Valor vendido (VENDIDO) | Q183,187,635 |
| Valor total inventario | Q205,597,849 |
| Absorcion Benestare | 86.4% |
| Absorcion Bosques Las Tapias | 21.4% |
| Absorcion Boulevard 5 | 97.3% |

---

## Limitaciones conocidas

1. **BLT Torre B sin datos de clientes**: La hoja de calculo contiene solo la estructura de precios (117 unidades). No hay nombres de clientes, vendedores ni informacion de creditos. Todas las unidades aparecen como DISPONIBLE. Los precios mostrados son precios de lista, no precios de venta.

2. **Benestare Torre A datos de julio 2025**: Los datos de Torre A son 5 meses mas antiguos que los de Torres B y C (diciembre 2025). Muchas unidades con cliente asignado muestran `precioTotal = 0` y se clasifican como RESERVADO en lugar de VENDIDO. Esto puede subestimar el avance real de ventas de Torre A.

3. **Aproximacion de estado VENDIDO**: El verdadero disparador de VENDIDO es el deposito del credito bancario, informacion que no esta explicitamente codificada como un campo binario en las hojas de calculo. La heuristica usada (cliente + precio > 0) es una aproximacion razonable pero puede diferir de la realidad operativa.

4. **Sin datos temporales de absorcion**: Las hojas de calculo son snapshots puntuales, no series de tiempo. No es posible calcular velocidad de venta (unidades/mes) ni tendencias de absorcion historica sin datos de fechas de cierre adicionales.

5. **Datos de Boulevard 5**: El archivo Excel tiene problemas de XML que impiden su lectura con openpyxl. Se usa un parser manual (zipfile + XML). Algunos campos pueden tener precision reducida en la extraccion.

6. **Columna PIPEDRIVE**: El campo "TRATO EN PIPEDRIVE" (SI/NO) de Boulevard 5 indica presencia en el CRM pero no afecta la determinacion de estado. Se almacena informativamente.

---

## Actualizacion de datos

Para actualizar el dashboard con nuevos datos:

1. Reemplazar los archivos Excel en `ssot/` con las versiones actualizadas
2. Ejecutar el script de extraccion:
   ```bash
   cd scripts
   python3 extract_data.py
   ```
3. Regenerar el modulo de datos:
   ```bash
   python3 -c "
   import json
   with open('scripts/data.json') as f:
       data = json.load(f)
   js = 'const DATA = ' + json.dumps(data, ensure_ascii=False) + ';\n\nexport default DATA;\n'
   with open('src/data/projectData.js', 'w') as f:
       f.write(js)
   "
   ```
4. Commit y push:
   ```bash
   git add src/data/projectData.js
   git commit -m "Update data from latest Excel files"
   git push
   ```
   Vercel despliega automaticamente al recibir el push.

Los nombres de las hojas y la estructura de columnas deben mantenerse consistentes con los archivos originales. Si la estructura cambia, sera necesario actualizar `scripts/extract_data.py`.
