# 📱 Dashboards Detallados por Rol
## Sistema de Gestión Documental y Pagos

---

## 🎨 DISEÑO GENERAL

### Principios de Diseño

1. **Consistencia:** Mismo estilo visual en todos los dashboards
2. **Claridad:** Información importante visible de inmediato
3. **Accesibilidad:** Colores contrastantes, texto legible
4. **Responsive:** Funciona en móvil, tablet y desktop
5. **Performance:** Carga rápida, datos optimizados

### Componentes Reutilizables

- `Card`: Contenedor de información
- `Button`: Botones con variantes (primary, secondary, danger)
- `Table`: Tablas con paginación y filtros
- `Modal`: Ventanas modales
- `Notification`: Notificaciones toast
- `Badge`: Etiquetas de estado
- `Chart`: Gráficos (Chart.js)

---

## 👨‍🏫 DASHBOARD DOCENTE

### Layout Completo

```
┌─────────────────────────────────────────────────────────────────┐
│  Header                                                          │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ [Logo]  Sistema de Gestión  │  🔔(3)  │  👤 Ana Torres  │  │
│  └───────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│  Sidebar              │  Contenido Principal                    │
│  ┌─────────────────┐  │  ┌─────────────────────────────────┐  │
│  │ 🏠 Inicio       │  │  │  📅 MI CLASE DE HOY              │  │
│  │ 📅 Mi Horario   │  │  │  ┌─────────────────────────────┐ │  │
│  │ ✅ Asistencias  │  │  │  │ 08:00 - 10:00              │ │  │
│  │ 💰 Mis Pagos    │  │  │  │ Matemática Financiera      │ │  │
│  │ 📄 Documentos   │  │  │  │ Aula 301                    │ │  │
│  │ 📋 Trámites     │  │  │  │                            │ │  │
│  │ 🔔 Notificaciones│ │  │  │ [MARCAR ENTRADA] 🟢        │ │  │
│  │                 │  │  │  └─────────────────────────────┘ │  │
│  │                 │  │  │                                  │  │
│  │                 │  │  │  ┌──────────┐  ┌──────────┐   │  │
│  │                 │  │  │  │💰 RESUMEN │  │📄 DOCUMENTOS│ │  │
│  │                 │  │  │  │  DEL MES   │  │  PENDIENTES │ │  │
│  │                 │  │  │  │            │  │            │ │  │
│  │                 │  │  │  │ Horas: 76h│  │ 2 pendientes│ │  │
│  │                 │  │  │  │ Monto:    │  │            │ │  │
│  │                 │  │  │  │ S/ 3,500  │  │ [Ver Todos] │ │  │
│  │                 │  │  │  │            │  │            │ │  │
│  │                 │  │  │  │ [Ver Detalle]│            │ │  │
│  │                 │  │  │  └──────────┘  └──────────┘   │  │
│  │                 │  │  │                                  │  │
│  │                 │  │  │  ┌───────────────────────────┐  │  │
│  │                 │  │  │  │ 🔔 NOTIFICACIONES         │  │  │
│  │                 │  │  │  │ • Nueva boleta disponible  │  │  │
│  │                 │  │  │  │ • Recordatorio: Clase 15min│  │  │
│  │                 │  │  │  │ [Ver Todas]               │  │  │
│  │                 │  │  │  └───────────────────────────┘  │  │
│  └─────────────────┘  └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Componentes Específicos

#### 1. Card: Mi Clase de Hoy

**Estado: Sin clase programada**
```
┌─────────────────────────────────┐
│ 📅 MI CLASE DE HOY              │
├─────────────────────────────────┤
│                                 │
│  No tienes clases programadas   │
│  para hoy                       │
│                                 │
│  [Ver Mi Horario Completo]      │
│                                 │
└─────────────────────────────────┘
```

**Estado: Clase programada, sin marcar entrada**
```
┌─────────────────────────────────┐
│ 📅 MI CLASE DE HOY              │
├─────────────────────────────────┤
│                                 │
│  ⏰ 08:00 - 10:00               │
│  📚 Matemática Financiera       │
│  🏫 Aula 301                    │
│                                 │
│  [MARCAR ENTRADA] 🟢            │
│                                 │
└─────────────────────────────────┘
```

**Estado: Entrada marcada, esperando salida**
```
┌─────────────────────────────────┐
│ 📅 MI CLASE DE HOY              │
├─────────────────────────────────┤
│                                 │
│  ✅ Entrada: 08:02              │
│  ⏰ 08:00 - 10:00               │
│  📚 Matemática Financiera       │
│  🏫 Aula 301                    │
│                                 │
│  [MARCAR SALIDA] 🔴             │
│                                 │
└─────────────────────────────────┘
```

**Estado: Clase completada**
```
┌─────────────────────────────────┐
│ 📅 MI CLASE DE HOY              │
├─────────────────────────────────┤
│                                 │
│  ✅ Entrada: 08:02              │
│  ✅ Salida: 10:00               │
│  ⏰ 08:00 - 10:00               │
│  📚 Matemática Financiera       │
│  🏫 Aula 301                    │
│                                 │
│  Horas trabajadas: 1.97h        │
│  Monto: S/ 100.00              │
│                                 │
│  [Ver Detalle]                  │
│                                 │
└─────────────────────────────────┘
```

#### 2. Card: Resumen del Mes

```
┌─────────────────────────────────┐
│ 💰 RESUMEN DEL MES              │
│    Noviembre 2024               │
├─────────────────────────────────┤
│                                 │
│  Horas trabajadas: 76h          │
│  Clases programadas: 40         │
│  Asistencias: 36                │
│  Tardanzas: 2                   │
│  Faltas: 2                      │
│                                 │
│  ───────────────────────────    │
│                                 │
│  Monto estimado:                │
│  S/ 3,500.00                   │
│                                 │
│  [Ver Detalle Completo]         │
│                                 │
└─────────────────────────────────┘
```

#### 3. Card: Documentos Pendientes

```
┌─────────────────────────────────┐
│ 📄 DOCUMENTOS PENDIENTES        │
├─────────────────────────────────┤
│                                 │
│  🔴 2 documentos sin firmar    │
│                                 │
│  • Contrato 2025-I              │
│   Enviado: 25/11/2024          │
│                                 │
│  • Boleta Noviembre 2024        │
│   Enviado: 30/11/2024          │
│                                 │
│  [Ver Todos los Documentos]     │
│                                 │
└─────────────────────────────────┘
```

#### 4. Lista: Notificaciones Recientes

```
┌─────────────────────────────────┐
│ 🔔 NOTIFICACIONES RECIENTES     │
├─────────────────────────────────┤
│                                 │
│  🔴 Nueva boleta disponible     │
│     Hace 2 horas                │
│                                 │
│  ⚠️ Recordatorio: Clase en 15min│
│     Hace 30 minutos             │
│                                 │
│  ✅ Horario actualizado         │
│     Ayer                        │
│                                 │
│  [Ver Todas] [Marcar como leídas]│
│                                 │
└─────────────────────────────────┘
```

### Páginas Secundarias

#### Página: Mi Horario

- Vista semanal (calendario)
- Vista mensual (calendario)
- Lista de horarios
- Filtro por período

#### Página: Mis Asistencias

- Tabla con todas las asistencias
- Filtros: período, mes, estado
- Gráfico de asistencias del mes
- Exportar a Excel

#### Página: Mis Pagos

- Lista de boletas
- Ver detalle de cada boleta
- Descargar PDF/Excel
- Historial de pagos

---

## 👨‍💼 DASHBOARD ÁREA ACADÉMICA

### Layout Completo

```
┌─────────────────────────────────────────────────────────────────┐
│  Header                                                          │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ [Logo]  Sistema de Gestión  │  🔔(5)  │  👤 Carlos Vega  │  │
│  └───────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│  Sidebar              │  Contenido Principal                    │
│  ┌─────────────────┐  │  ┌─────────────────────────────────┐  │
│  │ 🏠 Inicio       │  │  │  📊 RESUMEN DEL PERÍODO         │  │
│  │ 📅 Horarios      │  │  │     2024-II                     │  │
│  │ 👥 Docentes      │  │  │  ┌─────────────────────────────┐ │  │
│  │ 📚 Cursos        │  │  │  │ Horarios creados: 125      │ │  │
│  │ 🏫 Aulas         │  │  │  │ Docentes con horario: 38/42│ │  │
│  │ 📊 Reportes      │  │  │  │ Conflictos: 2              │ │  │
│  │                 │  │  │  │ Aulas utilizadas: 8/10       │ │  │
│  │                 │  │  │  └─────────────────────────────┘ │  │
│  │                 │  │  │                                  │  │
│  │                 │  │  │  ┌──────────┐  ┌──────────┐   │  │
│  │                 │  │  │  │⚠️ ALERTAS │  │📅 HORARIOS│   │  │
│  │                 │  │  │  │          │  │   DE HOY  │   │  │
│  │                 │  │  │  │ • 4 docs │  │          │   │  │
│  │                 │  │  │  │   sin    │  │ 15 clases │   │  │
│  │                 │  │  │  │   horario│  │          │   │  │
│  │                 │  │  │  │ • 2      │  │ [Ver Todos]│ │  │
│  │                 │  │  │  │   conflictos│            │ │  │
│  │                 │  │  │  └──────────┘  └──────────┘   │  │
│  │                 │  │  │                                  │  │
│  │                 │  │  │  ┌───────────────────────────┐  │  │
│  │                 │  │  │  │ 📋 ACCIONES RÁPIDAS       │  │  │
│  │                 │  │  │  │ [Crear Horario]           │  │  │
│  │                 │  │  │  │ [Ver Conflictos]         │  │  │
│  │                 │  │  │  │ [Asignación Masiva]       │  │  │
│  │                 │  │  │  │ [Exportar Reporte]        │  │  │
│  │                 │  │  │  └───────────────────────────┘  │  │
│  └─────────────────┘  └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Componentes Específicos

#### 1. Resumen del Período

```
┌─────────────────────────────────┐
│ 📊 RESUMEN DEL PERÍODO          │
│    2024-II                      │
├─────────────────────────────────┤
│                                 │
│  Horarios creados: 125          │
│  Docentes con horario: 38/42   │
│  Conflictos detectados: 2       │
│  Aulas utilizadas: 8/10         │
│                                 │
│  ───────────────────────────    │
│                                 │
│  Progreso: ████████░░ 90%      │
│                                 │
│  [Ver Reporte Completo]         │
│                                 │
└─────────────────────────────────┘
```

#### 2. Alertas

```
┌─────────────────────────────────┐
│ ⚠️ ALERTAS                      │
├─────────────────────────────────┤
│                                 │
│  🔴 4 docentes sin horario      │
│     • Juan Pérez                │
│     • María García              │
│     • Pedro López               │
│     • Ana Martínez              │
│                                 │
│  🟡 2 conflictos de horarios    │
│     • Aula 301 - Lunes 08:00    │
│     • Docente: Carlos Vega      │
│                                 │
│  [Ver Detalles]                 │
│                                 │
└─────────────────────────────────┘
```

#### 3. Horarios de Hoy

```
┌─────────────────────────────────┐
│ 📅 HORARIOS DE HOY              │
│    Lunes, 25 de Noviembre      │
├─────────────────────────────────┤
│                                 │
│  08:00 - 10:00                  │
│  • Matemática Financiera        │
│    Aula 301 - Ana Torres        │
│                                 │
│  10:00 - 12:00                  │
│  • Contabilidad Básica          │
│    Aula 302 - Juan Pérez        │
│                                 │
│  ... (13 más)                   │
│                                 │
│  [Ver Todos] [Filtrar por Aula] │
│                                 │
└─────────────────────────────────┘
```

---

## 👩‍💼 DASHBOARD RRHH

### Componentes Principales

#### 1. Resumen de Documentos

```
┌─────────────────────────────────┐
│ 📄 DOCUMENTOS                   │
├─────────────────────────────────┤
│                                 │
│  Pendientes de firma: 12        │
│  Firmados este mes: 45          │
│  Vistos sin firmar: 3           │
│                                 │
│  ───────────────────────────    │
│                                 │
│  Tasa de firma: 85%             │
│                                 │
│  [Ver Documentos]               │
│                                 │
└─────────────────────────────────┘
```

#### 2. Resumen de Trámites

```
┌─────────────────────────────────┐
│ 📋 TRÁMITES                     │
├─────────────────────────────────┤
│                                 │
│  Por revisar: 5                 │
│  Aprobados: 8                   │
│  Rechazados: 2                  │
│  En proceso: 3                  │
│                                 │
│  [Ver Trámites]                 │
│                                 │
└─────────────────────────────────┘
```

#### 3. Boletas Recibidas

```
┌─────────────────────────────────┐
│ 💰 BOLETAS                      │
├─────────────────────────────────┤
│                                 │
│  Recibidas de Contabilidad: 42 │
│  Enviadas a docentes: 38        │
│  Pendientes de envío: 4         │
│                                 │
│  [Ver Boletas]                 │
│                                 │
└─────────────────────────────────┘
```

---

## 💰 DASHBOARD CONTABILIDAD

### Componentes Principales

#### 1. Resumen Financiero

```
┌─────────────────────────────────┐
│ 💰 RESUMEN FINANCIERO           │
│    Noviembre 2024               │
├─────────────────────────────────┤
│                                 │
│  Total a pagar:                │
│  S/ 145,230.00                 │
│                                 │
│  Boletas generadas: 42/42      │
│  Boletas firmadas: 38/42       │
│  Observaciones: 2              │
│                                 │
│  Descuentos totales:            │
│  S/ 3,200.00                   │
│                                 │
│  [Ver Detalle]                  │
│                                 │
└─────────────────────────────────┘
```

#### 2. Gráfico de Pagos

```
┌─────────────────────────────────┐
│ 📊 PAGOS MENSUALES              │
├─────────────────────────────────┤
│                                 │
│     │                            │
│ 200k│     ████                  │
│     │     ████                  │
│ 150k│  ████  ████               │
│     │  ████  ████               │
│ 100k│███████████████            │
│     │███████████████            │
│  50k│███████████████            │
│     │███████████████            │
│   0 └────────────────────────   │
│     Jul  Aug  Sep  Oct  Nov      │
│                                 │
│  [Exportar Gráfico]             │
│                                 │
└─────────────────────────────────┘
```

---

## 👑 DASHBOARD ADMINISTRADOR

### Componentes Principales

#### 1. Resumen de Usuarios

```
┌─────────────────────────────────┐
│ 👥 USUARIOS                     │
├─────────────────────────────────┤
│                                 │
│  Activos: 48                    │
│  Inactivos: 5                   │
│  Bloqueados: 2                  │
│                                 │
│  Por rol:                        │
│  • Docentes: 42                 │
│  • Área Académica: 5            │
│  • RRHH: 3                      │
│  • Contabilidad: 2              │
│  • Admin: 1                    │
│                                 │
│  [Ver Usuarios]                 │
│                                 │
└─────────────────────────────────┘
```

#### 2. Actividad del Sistema

```
┌─────────────────────────────────┐
│ 📊 ACTIVIDAD                    │
├─────────────────────────────────┤
│                                 │
│  Logins hoy: 35                 │
│  Acciones registradas: 1,234    │
│  Errores: 0                     │
│                                 │
│  ───────────────────────────    │
│                                 │
│  Uptime: 99.9%                   │
│  Último reinicio: Hace 15 días  │
│                                 │
│  [Ver Auditoría]                 │
│                                 │
└─────────────────────────────────┘
```

---

## 🎨 GUÍA DE ESTILOS

### Colores

- **Primary:** #2563eb (Azul)
- **Success:** #10b981 (Verde)
- **Warning:** #f59e0b (Amarillo)
- **Danger:** #ef4444 (Rojo)
- **Info:** #3b82f6 (Azul claro)
- **Background:** #f9fafb (Gris claro)
- **Text:** #111827 (Gris oscuro)

### Tipografía

- **Font Family:** Inter, sans-serif
- **Títulos:** 24px, bold
- **Subtítulos:** 18px, semibold
- **Cuerpo:** 16px, regular
- **Pequeño:** 14px, regular

### Espaciado

- **Padding cards:** 24px
- **Margin entre cards:** 16px
- **Border radius:** 8px

---

**Última actualización:** 2024-11-30








