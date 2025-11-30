# 📋 PLAN DE PROYECTO - Sistema de Gestión Documental y Pagos
## Escuela Superior La Pontificia

### Metodología: Scrum
### Duración Total: 12 Sprints (6 meses)
### Sprint Duration: 2 semanas

---

## 🎯 VISIÓN DEL PRODUCTO

**Producto:** Sistema web de gestión documental y pagos para automatizar procesos administrativos del personal docente.

**Objetivo:** Digitalizar y automatizar la gestión de horarios, asistencias, pagos, documentos y trámites de 42 docentes.

---

## 👥 STAKEHOLDERS Y ROLES

### Product Owner
- Define prioridades y acepta entregables
- Representa a la Escuela Superior La Pontificia

### Scrum Master
- Facilita el proceso Scrum
- Elimina impedimentos

### Equipo de Desarrollo
- 2-3 Desarrolladores Backend (Spring Boot)
- 2 Desarrolladores Frontend (Next.js)
- 1 DBA (PostgreSQL)

---

## 📊 ROLES DEL SISTEMA Y PERMISOS

### 1. DOCENTE
**Permisos:**
- ✅ Ver su propio horario
- ✅ Ver sus clases del día
- ✅ Marcar entrada/salida de asistencia
- ✅ Ver sus asistencias históricas
- ✅ Ver sus boletas de pago
- ✅ Firmar documentos y boletas
- ✅ Crear trámites (permisos, certificados)
- ✅ Ver notificaciones
- ❌ Ver información de otros docentes
- ❌ Modificar horarios
- ❌ Generar boletas

**Dashboard Principal:**
- Mi clase de hoy (con botón marcar entrada/salida)
- Resumen del mes (horas trabajadas, monto estimado)
- Documentos pendientes de firma
- Trámites en proceso
- Notificaciones recientes

**Filtros Disponibles:**
- Filtro por período académico
- Filtro por mes (para asistencias y pagos)
- Filtro por estado (documentos: enviado/visto/firmado)
- Filtro por tipo de trámite

---

### 2. ÁREA ACADÉMICA
**Permisos:**
- ✅ Crear horarios para docentes
- ✅ Modificar horarios
- ✅ Eliminar/cancelar horarios
- ✅ Ver lista completa de docentes
- ✅ Ver lista de cursos
- ✅ Ver lista de aulas
- ✅ Ver horarios de todos los docentes
- ✅ Ver conflictos de horarios
- ✅ Ver reportes de horarios
- ❌ Ver pagos de docentes
- ❌ Modificar asistencias
- ❌ Generar boletas

**Dashboard Principal:**
- Resumen de horarios del período actual
- Horarios por crear (alertas)
- Conflictos de horarios detectados
- Docentes sin horarios asignados
- Estadísticas de asignación

**Filtros Disponibles:**
- Filtro por período académico
- Filtro por docente
- Filtro por curso
- Filtro por aula
- Filtro por día de la semana
- Filtro por estado (activo/cancelado)

---

### 3. RECURSOS HUMANOS (RRHH)
**Permisos:**
- ✅ Enviar documentos a docentes
- ✅ Ver estado de documentos (enviado/visto/firmado)
- ✅ Gestionar trámites de docentes
- ✅ Aprobar/rechazar trámites
- ✅ Ver lista de docentes
- ✅ Ver reportes de documentos
- ✅ Distribuir boletas de pago
- ❌ Crear horarios
- ❌ Generar boletas
- ❌ Modificar pagos

**Dashboard Principal:**
- Documentos pendientes de firma
- Trámites pendientes de revisión
- Boletas recibidas de Contabilidad
- Estadísticas de documentos (firmados/pendientes)
- Notificaciones importantes

**Filtros Disponibles:**
- Filtro por docente
- Filtro por tipo de documento
- Filtro por estado (enviado/visto/firmado)
- Filtro por fecha de envío
- Filtro por tipo de trámite
- Filtro por estado de trámite (recibido/en proceso/aprobado/rechazado)

---

### 4. CONTABILIDAD Y FINANZAS
**Permisos:**
- ✅ Ver todas las asistencias de todos los docentes
- ✅ Calcular pagos mensuales
- ✅ Generar boletas de pago (PDF/Excel)
- ✅ Ajustar pagos con justificación
- ✅ Ver reportes financieros
- ✅ Ver historial de pagos
- ✅ Exportar reportes
- ❌ Crear horarios
- ❌ Enviar documentos
- ❌ Crear usuarios

**Dashboard Principal:**
- Resumen financiero del mes
- Boletas generadas vs pendientes
- Docentes con pagos pendientes
- Observaciones de docentes
- Gráficos de pagos mensuales

**Filtros Disponibles:**
- Filtro por período académico
- Filtro por mes
- Filtro por docente
- Filtro por estado de boleta (generada/enviada/firmada)
- Filtro por rango de fechas
- Filtro por tipo de ajuste

---

### 5. ADMINISTRACIÓN GENERAL
**Permisos:**
- ✅ TODO (acceso completo)
- ✅ Crear usuarios
- ✅ Modificar usuarios
- ✅ Eliminar usuarios
- ✅ Asignar roles
- ✅ Ver auditoría completa
- ✅ Ver reportes de todos los módulos
- ✅ Configurar sistema
- ✅ Ver logs del sistema

**Dashboard Principal:**
- Resumen general del sistema
- Usuarios activos/inactivos
- Actividad reciente (auditoría)
- Estadísticas globales
- Alertas del sistema

**Filtros Disponibles:**
- Todos los filtros de todos los roles
- Filtro por usuario
- Filtro por módulo
- Filtro por acción (crear/modificar/eliminar)
- Filtro por fecha/hora
- Filtro por IP

---

## 🔐 SISTEMA DE AUTENTICACIÓN

### Flujo de Login

1. **Pantalla de Login**
   - Campo: Email institucional (@pontificia.edu)
   - Campo: Contraseña
   - Botón: "Iniciar Sesión"
   - Link: "¿Olvidaste tu contraseña?"
   - Validación en frontend antes de enviar

2. **Proceso Backend**
   - Validar formato de email
   - Buscar usuario en BD
   - Verificar contraseña con BCrypt
   - Verificar que usuario esté activo
   - Generar token JWT (válido 1 hora)
   - Registrar login en auditoría
   - Devolver token + información del usuario

3. **Almacenamiento del Token**
   - Frontend: Guardar en memoria (NO localStorage)
   - Incluir en header Authorization: Bearer {token}
   - Renovar automáticamente antes de expirar

4. **Validación en Cada Petición**
   - Middleware extrae token
   - Verifica firma y expiración
   - Extrae información del usuario
   - Pasa al siguiente filtro

### Recuperación de Contraseña
- Enviar email con token temporal
- Permitir cambio de contraseña
- Invalidar token después de uso

---

## 📱 DASHBOARDS POR ROL

### Dashboard DOCENTE

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│  Header: Logo | Notificaciones 🔔 | Perfil | Salir     │
├─────────────────────────────────────────────────────────┤
│  Sidebar:                                                │
│  - Inicio                                                │
│  - Mi Horario                                           │
│  - Mis Asistencias                                      │
│  - Mis Pagos                                            │
│  - Documentos                                           │
│  - Trámites                                             │
│  - Notificaciones                                       │
├─────────────────────────────────────────────────────────┤
│  Contenido Principal:                                   │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │ 📅 CLASE DE HOY  │  │ 💰 RESUMEN MES   │            │
│  │                  │  │                  │            │
│  │ 08:00 - 10:00   │  │ Horas: 76h       │            │
│  │ Matemáticas      │  │ Monto: S/ 3,500 │            │
│  │ Aula 301         │  │                  │            │
│  │                  │  │ [Ver Detalle]    │            │
│  │ [MARCAR ENTRADA] │  └──────────────────┘            │
│  └──────────────────┘                                  │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │ 📄 DOCUMENTOS    │  │ 📋 TRÁMITES      │            │
│  │                  │  │                  │            │
│  │ 2 pendientes     │  │ 1 en proceso     │            │
│  │                  │  │                  │            │
│  │ [Ver Documentos] │  │ [Ver Trámites]   │            │
│  └──────────────────┘  └──────────────────┘            │
│                                                          │
│  ┌──────────────────────────────────────────┐          │
│  │ 🔔 NOTIFICACIONES RECIENTES              │          │
│  │ - Nueva boleta disponible                │          │
│  │ - Recordatorio: Clase en 15 min          │          │
│  └──────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────┘
```

**Componentes:**
- Card "Mi Clase de Hoy" (solo si hay clase ese día)
- Card "Resumen del Mes" (horas trabajadas, monto estimado)
- Card "Documentos Pendientes" (contador)
- Card "Trámites" (estado)
- Lista de notificaciones recientes
- Gráfico de asistencias del mes (opcional)

---

### Dashboard ÁREA ACADÉMICA

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│  Header: Logo | Notificaciones 🔔 | Perfil | Salir     │
├─────────────────────────────────────────────────────────┤
│  Sidebar:                                                │
│  - Inicio                                                │
│  - Horarios                                              │
│  - Docentes                                              │
│  - Cursos                                                │
│  - Aulas                                                 │
│  - Reportes                                              │
├─────────────────────────────────────────────────────────┤
│  Contenido Principal:                                   │
│                                                          │
│  ┌──────────────────────────────────────────┐          │
│  │ 📊 RESUMEN DEL PERÍODO ACTUAL            │          │
│  │                                          │          │
│  │ Horarios creados: 125                    │          │
│  │ Docentes con horario: 38/42              │          │
│  │ Conflictos detectados: 2                 │          │
│  └──────────────────────────────────────────┘          │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │ ⚠️ ALERTAS       │  │ 📅 HORARIOS HOY  │            │
│  │                  │  │                  │            │
│  │ - 4 docentes sin │  │ 15 clases        │            │
│  │   horario        │  │                  │            │
│  │ - 2 conflictos   │  │ [Ver Horarios]   │            │
│  └──────────────────┘  └──────────────────┘            │
│                                                          │
│  ┌──────────────────────────────────────────┐          │
│  │ 📋 ACCIONES RÁPIDAS                      │          │
│  │ [Crear Horario] [Ver Conflictos]         │          │
│  │ [Asignar Masivo] [Exportar Reporte]     │          │
│  └──────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────┘
```

**Componentes:**
- Resumen estadístico del período
- Alertas y notificaciones importantes
- Acciones rápidas
- Tabla de horarios del día
- Gráfico de distribución de horarios

---

### Dashboard RRHH

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│  Header: Logo | Notificaciones 🔔 | Perfil | Salir     │
├─────────────────────────────────────────────────────────┤
│  Sidebar:                                                │
│  - Inicio                                                │
│  - Documentos                                            │
│  - Trámites                                              │
│  - Docentes                                              │
│  - Reportes                                              │
├─────────────────────────────────────────────────────────┤
│  Contenido Principal:                                   │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │ 📄 DOCUMENTOS   │  │ 📋 TRÁMITES      │            │
│  │                  │  │                  │            │
│  │ Pendientes: 12   │  │ Por revisar: 5   │            │
│  │ Firmados: 45     │  │ Aprobados: 8     │            │
│  │                  │  │                  │            │
│  │ [Ver Documentos] │  │ [Ver Trámites]   │            │
│  └──────────────────┘  └──────────────────┘            │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │ 💰 BOLETAS       │  │ 📊 ESTADÍSTICAS  │            │
│  │                  │  │                  │            │
│  │ Recibidas: 42    │  │ Firmas este mes: │            │
│  │ Enviadas: 38     │  │ 85%              │            │
│  │                  │  │                  │            │
│  │ [Ver Boletas]    │  │ [Ver Reporte]    │            │
│  └──────────────────┘  └──────────────────┘            │
└─────────────────────────────────────────────────────────┘
```

**Componentes:**
- Cards de resumen (documentos, trámites, boletas)
- Estadísticas de firmas
- Lista de documentos pendientes
- Lista de trámites por revisar
- Gráfico de documentos por estado

---

### Dashboard CONTABILIDAD

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│  Header: Logo | Notificaciones 🔔 | Perfil | Salir     │
├─────────────────────────────────────────────────────────┤
│  Sidebar:                                                │
│  - Inicio                                                │
│  - Asistencias                                           │
│  - Pagos                                                 │
│  - Boletas                                               │
│  - Reportes                                              │
├─────────────────────────────────────────────────────────┤
│  Contenido Principal:                                   │
│                                                          │
│  ┌──────────────────────────────────────────┐          │
│  │ 💰 RESUMEN FINANCIERO - NOVIEMBRE 2024  │          │
│  │                                          │          │
│  │ Total a pagar: S/ 145,230.00            │          │
│  │ Boletas generadas: 42/42                │          │
│  │ Boletas firmadas: 38/42                 │          │
│  │ Observaciones: 2                        │          │
│  └──────────────────────────────────────────┘          │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │ 📊 GRÁFICO       │  │ ⚠️ OBSERVACIONES │            │
│  │ PAGOS MENSUALES  │  │                  │            │
│  │                  │  │ - Juan Pérez     │            │
│  │ [Gráfico de      │  │ - Ana Torres     │            │
│  │  barras]         │  │                  │            │
│  └──────────────────┘  └──────────────────┘            │
│                                                          │
│  ┌──────────────────────────────────────────┐          │
│  │ 📋 ACCIONES RÁPIDAS                      │          │
│  │ [Generar Boletas] [Ver Asistencias]      │          │
│  │ [Exportar Reporte] [Ajustar Pago]       │          │
│  └──────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────┘
```

**Componentes:**
- Resumen financiero del mes
- Gráfico de pagos mensuales
- Lista de observaciones pendientes
- Tabla de boletas (estado)
- Acciones rápidas

---

### Dashboard ADMINISTRADOR

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│  Header: Logo | Notificaciones 🔔 | Perfil | Salir     │
├─────────────────────────────────────────────────────────┤
│  Sidebar:                                                │
│  - Inicio                                                │
│  - Usuarios                                              │
│  - Auditoría                                             │
│  - Configuración                                         │
│  - Reportes                                              │
│  - Todos los módulos                                     │
├─────────────────────────────────────────────────────────┤
│  Contenido Principal:                                   │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │ 👥 USUARIOS      │  │ 📊 ACTIVIDAD     │            │
│  │                  │  │                  │            │
│  │ Activos: 48      │  │ Logins hoy: 35   │            │
│  │ Inactivos: 5     │  │ Acciones: 1,234  │            │
│  │                  │  │                  │            │
│  │ [Ver Usuarios]   │  │ [Ver Auditoría]  │            │
│  └──────────────────┘  └──────────────────┘            │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │ ⚠️ ALERTAS       │  │ 📈 ESTADÍSTICAS  │            │
│  │                  │  │                  │            │
│  │ - 2 usuarios     │  │ Sistema: OK      │            │
│  │   bloqueados     │  │ BD: OK           │            │
│  │ - 1 error crítico│  │ Uptime: 99.9%    │            │
│  └──────────────────┘  └──────────────────┘            │
│                                                          │
│  ┌──────────────────────────────────────────┐          │
│  │ 📋 ACCESO RÁPIDO A MÓDULOS               │          │
│  │ [Horarios] [Asistencias] [Pagos]        │          │
│  │ [Documentos] [Trámites] [Reportes]      │          │
│  └──────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────┘
```

**Componentes:**
- Resumen de usuarios
- Actividad del sistema
- Alertas y errores
- Estadísticas globales
- Acceso rápido a todos los módulos
- Logs recientes

---

## 📦 MÓDULOS DEL SISTEMA

### Módulo 1: Autenticación y Autorización
- Login/Logout
- Recuperación de contraseña
- Gestión de sesiones
- Middleware de seguridad

### Módulo 2: Gestión de Usuarios
- CRUD de usuarios
- Asignación de roles
- Gestión de permisos
- Perfiles de usuario

### Módulo 3: Gestión de Horarios
- Crear/Modificar/Eliminar horarios
- Validación de conflictos
- Visualización de horarios
- Reportes de horarios

### Módulo 4: Control de Asistencias
- Marcar entrada/salida
- Cálculo automático de tardanzas
- Cálculo de descuentos
- Historial de asistencias
- Reportes de asistencias

### Módulo 5: Gestión de Pagos
- Cálculo de pagos mensuales
- Generación de boletas (PDF/Excel)
- Ajustes de pagos
- Historial de pagos
- Reportes financieros

### Módulo 6: Gestión Documental
- Subir documentos
- Enviar a docentes
- Firma digital
- Seguimiento de documentos
- Reportes de documentos

### Módulo 7: Gestión de Trámites
- Crear trámites
- Aprobar/Rechazar trámites
- Seguimiento de estado
- Respuestas oficiales
- Reportes de trámites

### Módulo 8: Notificaciones
- Notificaciones en tiempo real
- Notificaciones push
- Historial de notificaciones
- Configuración de preferencias

### Módulo 9: Reportes
- Reportes por módulo
- Exportación (PDF/Excel)
- Gráficos y estadísticas
- Reportes personalizados

### Módulo 10: Auditoría
- Registro de acciones
- Logs del sistema
- Búsqueda de eventos
- Exportación de logs

---

## 🏃 SPRINTS - PLANIFICACIÓN

### SPRINT 0: Setup y Configuración (Semana 0)
**Objetivo:** Configurar entorno de desarrollo

**Tareas:**
- [ ] Configurar repositorio Git
- [ ] Crear estructura de proyecto Backend (Spring Boot)
- [ ] Crear estructura de proyecto Frontend (Next.js)
- [ ] Configurar base de datos PostgreSQL
- [ ] Configurar variables de entorno
- [ ] Documentación inicial

**Entregables:**
- Proyecto inicializado
- Base de datos creada
- Ambientes configurados

---

### SPRINT 1: Base de Datos y Modelos (Semanas 1-2)
**Objetivo:** Crear esquema de base de datos completo

**User Stories:**
- Como desarrollador, necesito que todas las tablas estén creadas para poder trabajar con datos
- Como desarrollador, necesito que las relaciones estén definidas para mantener integridad

**Tareas:**
- [ ] Crear script de base de datos
- [ ] Crear entidades JPA (15 tablas)
- [ ] Configurar relaciones entre entidades
- [ ] Crear repositorios base
- [ ] Insertar datos iniciales (roles, períodos, carreras, cursos, aulas)
- [ ] Crear usuarios de prueba

**Entregables:**
- Base de datos completa
- Entidades JPA creadas
- Datos iniciales cargados

---

### SPRINT 2: Autenticación y Seguridad (Semanas 3-4)
**Objetivo:** Sistema de login funcional con JWT

**User Stories:**
- Como usuario, necesito iniciar sesión con mi email y contraseña para acceder al sistema
- Como sistema, necesito validar tokens JWT para proteger las rutas

**Tareas:**
- [ ] Implementar endpoint de login
- [ ] Implementar generación de tokens JWT
- [ ] Crear middleware de autenticación
- [ ] Crear middleware de autorización
- [ ] Implementar filtros de seguridad
- [ ] Crear pantalla de login (Frontend)
- [ ] Implementar guard de rutas (Frontend)
- [ ] Manejo de sesiones

**Entregables:**
- Login funcional
- Tokens JWT funcionando
- Middleware de seguridad activo

---

### SPRINT 3: Gestión de Usuarios (Semanas 5-6)
**Objetivo:** CRUD completo de usuarios

**User Stories:**
- Como administrador, necesito crear usuarios para dar acceso al sistema
- Como administrador, necesito asignar roles a usuarios

**Tareas:**
- [ ] Endpoints CRUD de usuarios
- [ ] Asignación de roles
- [ ] Validaciones de datos
- [ ] Pantalla de gestión de usuarios (Admin)
- [ ] Formularios de creación/edición
- [ ] Listado de usuarios con filtros

**Entregables:**
- CRUD de usuarios funcional
- Asignación de roles funcionando

---

### SPRINT 4: Gestión de Horarios (Semanas 7-8)
**Objetivo:** Crear y gestionar horarios

**User Stories:**
- Como Área Académica, necesito crear horarios para asignar clases a docentes
- Como docente, necesito ver mi horario semanal

**Tareas:**
- [ ] Endpoints de horarios (CRUD)
- [ ] Validación de conflictos
- [ ] Pantalla de creación de horarios
- [ ] Visualización de horarios (calendario)
- [ ] Filtros y búsqueda
- [ ] Reportes de horarios

**Entregables:**
- Creación de horarios funcional
- Visualización de horarios
- Validación de conflictos

---

### SPRINT 5: Control de Asistencias (Semanas 9-10)
**Objetivo:** Sistema de marcado de asistencias

**User Stories:**
- Como docente, necesito marcar mi entrada y salida para registrar mi asistencia
- Como sistema, necesito calcular automáticamente tardanzas y descuentos

**Tareas:**
- [ ] Endpoints de asistencias
- [ ] Lógica de cálculo de tardanzas
- [ ] Lógica de cálculo de descuentos
- [ ] Pantalla de marcado de asistencia
- [ ] Historial de asistencias
- [ ] Reportes de asistencias

**Entregables:**
- Marcado de asistencias funcional
- Cálculos automáticos funcionando

---

### SPRINT 6: Gestión de Pagos (Semanas 11-12)
**Objetivo:** Cálculo y generación de boletas

**User Stories:**
- Como Contabilidad, necesito generar boletas de pago para todos los docentes
- Como docente, necesito ver mi boleta de pago

**Tareas:**
- [ ] Endpoints de pagos
- [ ] Lógica de cálculo de pagos mensuales
- [ ] Generación de PDF (boletas)
- [ ] Generación de Excel (boletas)
- [ ] Pantalla de generación de boletas
- [ ] Visualización de boletas
- [ ] Ajustes de pagos

**Entregables:**
- Generación de boletas funcional
- PDF y Excel generándose correctamente

---

### SPRINT 7: Gestión Documental (Semanas 13-14)
**Objetivo:** Envío y firma de documentos

**User Stories:**
- Como RRHH, necesito enviar documentos a docentes
- Como docente, necesito firmar documentos digitalmente

**Tareas:**
- [ ] Endpoints de documentos
- [ ] Subida de archivos
- [ ] Envío de documentos
- [ ] Sistema de firma digital
- [ ] Pantalla de gestión de documentos (RRHH)
- [ ] Pantalla de documentos (Docente)
- [ ] Seguimiento de estado

**Entregables:**
- Envío de documentos funcional
- Firma digital funcionando

---

### SPRINT 8: Gestión de Trámites (Semanas 15-16)
**Objetivo:** Sistema de solicitudes y trámites

**User Stories:**
- Como docente, necesito crear trámites para hacer solicitudes
- Como RRHH, necesito gestionar trámites de docentes

**Tareas:**
- [ ] Endpoints de trámites
- [ ] Creación de trámites
- [ ] Aprobación/Rechazo de trámites
- [ ] Pantalla de creación de trámites
- [ ] Pantalla de gestión de trámites (RRHH)
- [ ] Seguimiento de estado

**Entregables:**
- Sistema de trámites funcional

---

### SPRINT 9: Notificaciones (Semanas 17-18)
**Objetivo:** Sistema de notificaciones en tiempo real

**User Stories:**
- Como usuario, necesito recibir notificaciones cuando haya cambios importantes
- Como sistema, necesito enviar notificaciones automáticas

**Tareas:**
- [ ] Sistema de notificaciones backend
- [ ] WebSocket para tiempo real
- [ ] Notificaciones push (opcional)
- [ ] Componente de notificaciones (Frontend)
- [ ] Historial de notificaciones
- [ ] Configuración de preferencias

**Entregables:**
- Notificaciones en tiempo real funcionando

---

### SPRINT 10: Dashboards (Semanas 19-20)
**Objetivo:** Dashboards completos para cada rol

**User Stories:**
- Como usuario, necesito ver un resumen de mi información al iniciar sesión
- Como administrador, necesito ver estadísticas del sistema

**Tareas:**
- [ ] Dashboard Docente
- [ ] Dashboard Área Académica
- [ ] Dashboard RRHH
- [ ] Dashboard Contabilidad
- [ ] Dashboard Administrador
- [ ] Gráficos y estadísticas
- [ ] Componentes reutilizables

**Entregables:**
- Todos los dashboards funcionales

---

### SPRINT 11: Reportes y Auditoría (Semanas 21-22)
**Objetivo:** Sistema completo de reportes y auditoría

**User Stories:**
- Como administrador, necesito ver un registro de todas las acciones del sistema
- Como usuario, necesito exportar reportes en PDF/Excel

**Tareas:**
- [ ] Módulo de auditoría
- [ ] Registro de acciones
- [ ] Búsqueda de eventos
- [ ] Generación de reportes
- [ ] Exportación de reportes
- [ ] Pantallas de reportes

**Entregables:**
- Sistema de auditoría funcional
- Reportes exportables

---

### SPRINT 12: Testing, Optimización y Deploy (Semanas 23-24)
**Objetivo:** Sistema listo para producción

**User Stories:**
- Como desarrollador, necesito que el sistema esté probado y optimizado
- Como administrador, necesito que el sistema esté desplegado en producción

**Tareas:**
- [ ] Pruebas unitarias
- [ ] Pruebas de integración
- [ ] Pruebas de carga
- [ ] Optimización de consultas
- [ ] Optimización de frontend
- [ ] Documentación de usuario
- [ ] Deploy a producción
- [ ] Capacitación de usuarios

**Entregables:**
- Sistema probado y optimizado
- Sistema desplegado en producción
- Documentación completa

---

## 🔍 FILTROS POR MÓDULO Y ROL

### Módulo: Horarios

**Área Académica:**
- Filtro por período
- Filtro por docente
- Filtro por curso
- Filtro por aula
- Filtro por día
- Filtro por estado
- Búsqueda por texto

**Docente:**
- Filtro por período
- Filtro por mes
- Solo muestra sus propios horarios

---

### Módulo: Asistencias

**Docente:**
- Filtro por período
- Filtro por mes
- Filtro por estado (Presente/Tardanza/Falta)
- Solo muestra sus propias asistencias

**Contabilidad:**
- Filtro por período
- Filtro por mes
- Filtro por docente
- Filtro por estado
- Filtro por rango de fechas

**Administrador:**
- Todos los filtros anteriores
- Filtro por IP
- Filtro por hora

---

### Módulo: Pagos

**Docente:**
- Filtro por período
- Filtro por mes
- Solo muestra sus propias boletas

**Contabilidad:**
- Filtro por período
- Filtro por mes
- Filtro por docente
- Filtro por estado de boleta
- Filtro por rango de montos

**Administrador:**
- Todos los filtros anteriores
- Filtro por banco
- Filtro por tipo de contrato

---

### Módulo: Documentos

**Docente:**
- Filtro por tipo
- Filtro por estado (Enviado/Visto/Firmado)
- Filtro por fecha
- Solo muestra sus propios documentos

**RRHH:**
- Filtro por docente
- Filtro por tipo
- Filtro por estado
- Filtro por fecha de envío
- Búsqueda por título

**Administrador:**
- Todos los filtros anteriores
- Filtro por remitente

---

### Módulo: Trámites

**Docente:**
- Filtro por tipo
- Filtro por estado
- Filtro por fecha
- Solo muestra sus propios trámites

**RRHH:**
- Filtro por docente
- Filtro por tipo
- Filtro por estado
- Filtro por fecha
- Búsqueda por título

**Administrador:**
- Todos los filtros anteriores

---

## 📝 DEFINICIÓN DE TERMINADO (DoD)

Para que una tarea se considere terminada debe cumplir:

1. ✅ Código desarrollado y funcionando
2. ✅ Pruebas unitarias escritas y pasando
3. ✅ Código revisado (Code Review)
4. ✅ Documentación actualizada
5. ✅ Sin errores de linter
6. ✅ Integrado en rama principal
7. ✅ Probado en ambiente de desarrollo
8. ✅ Aprobado por Product Owner

---

## 🎯 CRITERIOS DE ACEPTACIÓN GENERALES

- El sistema debe funcionar en navegadores modernos (Chrome, Firefox, Edge)
- El sistema debe ser responsive (móvil, tablet, desktop)
- El sistema debe tener tiempos de respuesta < 2 segundos
- El sistema debe ser accesible (WCAG 2.1 nivel AA)
- El sistema debe tener backups automáticos de BD
- El sistema debe registrar todas las acciones importantes

---

## 📊 MÉTRICAS DE ÉXITO

- 100% de docentes usando el sistema para marcar asistencia
- Reducción del 80% en tiempo de cálculo de pagos
- Reducción del 90% en errores de cálculo
- 100% de documentos firmados digitalmente
- Tiempo de respuesta promedio < 1.5 segundos
- Disponibilidad del sistema > 99%

---

## 🚀 PRÓXIMOS PASOS

1. Revisar y aprobar este plan
2. Configurar herramientas de gestión (Jira/Trello)
3. Iniciar Sprint 0
4. Realizar Daily Standups
5. Realizar Sprint Reviews
6. Realizar Retrospectivas

---

**Última actualización:** 2024-11-30
**Versión del Plan:** 1.0








