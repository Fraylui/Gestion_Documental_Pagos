# 🔍 Análisis Técnico del Sistema
## Sistema de Gestión Documental y Pagos - Escuela Superior La Pontificia

---

## 📐 ARQUITECTURA DEL SISTEMA

### Arquitectura de 3 Capas + Middleware

```
┌─────────────────────────────────────────────────────────┐
│                    CAPA 1: FRONTEND                      │
│                  Next.js 14 + React 18                  │
│                                                          │
│  - Componentes React                                    │
│  - Páginas (App Router)                                 │
│  - Servicios API                                        │
│  - Hooks personalizados                                 │
│  - Estado global (Context API)                          │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ HTTP/HTTPS
                     │ REST API
                     ↓
┌─────────────────────────────────────────────────────────┐
│                  CAPA 2: MIDDLEWARE                      │
│              Spring Security + Filtros                  │
│                                                          │
│  1. CorsFilter          → Control de origen             │
│  2. LoggingFilter       → Registro de actividad         │
│  3. RateLimitingFilter  → Control de abuso             │
│  4. AuthenticationFilter → Validación de token JWT      │
│  5. AuthorizationFilter  → Validación de permisos        │
│  6. ValidationFilter    → Validación de datos           │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Peticiones validadas
                     ↓
┌─────────────────────────────────────────────────────────┐
│                    CAPA 3: BACKEND                      │
│                  Spring Boot 3.2.0                       │
│                                                          │
│  Controllers → Services → Repositories → Entities       │
│                                                          │
│  - REST Controllers                                     │
│  - Business Logic (Services)                            │
│  - Data Access (JPA Repositories)                       │
│  - Entity Models                                        │
│  - DTOs (Data Transfer Objects)                         │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ SQL Queries
                     ↓
┌─────────────────────────────────────────────────────────┐
│                  CAPA 4: BASE DE DATOS                  │
│                    PostgreSQL 14                         │
│                                                          │
│  - 15 tablas normalizadas                               │
│  - Índices optimizados                                  │
│  - Constraints de integridad                            │
│  - Triggers (si necesario)                               │
└─────────────────────────────────────────────────────────┘
```

---

## 🔐 SISTEMA DE AUTENTICACIÓN Y AUTORIZACIÓN

### Flujo de Autenticación

```
1. Usuario ingresa email y contraseña
   ↓
2. Frontend valida formato
   ↓
3. POST /api/auth/login
   ↓
4. Backend busca usuario por email
   ↓
5. Verifica contraseña con BCrypt
   ↓
6. Genera token JWT con:
   - usuario_id
   - email
   - roles[]
   - exp (expiración: 1 hora)
   ↓
7. Devuelve token al frontend
   ↓
8. Frontend guarda token en memoria
   ↓
9. Incluye token en header Authorization: Bearer {token}
```

### Estructura del Token JWT

```json
{
  "sub": "1",
  "email": "ana.torres@pontificia.edu",
  "roles": ["Docente"],
  "iat": 1701234567,
  "exp": 1701238167
}
```

### Middleware de Autenticación

**AuthenticationFilter.java** (Pseudocódigo)

```java
public class AuthenticationFilter extends OncePerRequestFilter {
    
    @Override
    protected void doFilterInternal(...) {
        // 1. Extraer token del header
        String token = extractToken(request);
        
        if (token == null) {
            // Ruta pública, continuar
            if (isPublicPath(request)) {
                filterChain.doFilter(request, response);
                return;
            }
            // Ruta protegida sin token → 401
            sendError(401, "No autorizado");
            return;
        }
        
        // 2. Validar token
        if (!jwtUtil.validateToken(token)) {
            sendError(401, "Token inválido o expirado");
            return;
        }
        
        // 3. Extraer información del usuario
        UserDetails userDetails = jwtUtil.extractUserDetails(token);
        
        // 4. Establecer contexto de seguridad
        SecurityContextHolder.getContext()
            .setAuthentication(new UsernamePasswordAuthenticationToken(
                userDetails, null, userDetails.getAuthorities()
            ));
        
        // 5. Continuar con la petición
        filterChain.doFilter(request, response);
    }
}
```

### Middleware de Autorización

**AuthorizationFilter.java** (Pseudocódigo)

```java
public class AuthorizationFilter extends OncePerRequestFilter {
    
    @Override
    protected void doFilterInternal(...) {
        Authentication auth = SecurityContextHolder.getContext()
            .getAuthentication();
        
        if (auth == null) {
            sendError(401, "No autenticado");
            return;
        }
        
        // Obtener rol del usuario
        String userRole = auth.getAuthorities().iterator().next()
            .getAuthority();
        
        // Obtener ruta solicitada
        String path = request.getRequestURI();
        String method = request.getMethod();
        
        // Verificar permisos
        if (!hasPermission(userRole, path, method)) {
            sendError(403, "No tienes permiso para esta acción");
            return;
        }
        
        // Continuar
        filterChain.doFilter(request, response);
    }
    
    private boolean hasPermission(String role, String path, String method) {
        // Lógica de permisos por rol
        if (role.equals("Docente")) {
            return canDocenteAccess(path, method);
        } else if (role.equals("Área Académica")) {
            return canAreaAcademicaAccess(path, method);
        }
        // ... otros roles
        return false;
    }
}
```

### Matriz de Permisos

| Ruta | Método | Docente | Área Académica | RRHH | Contabilidad | Admin |
|------|--------|---------|----------------|------|--------------|-------|
| `/api/horarios` | GET | ✅ (solo propios) | ✅ (todos) | ❌ | ❌ | ✅ |
| `/api/horarios` | POST | ❌ | ✅ | ❌ | ❌ | ✅ |
| `/api/asistencias/marcar` | POST | ✅ (solo propia) | ❌ | ❌ | ❌ | ✅ |
| `/api/asistencias` | GET | ✅ (solo propias) | ❌ | ❌ | ✅ (todas) | ✅ |
| `/api/pagos/generar` | POST | ❌ | ❌ | ❌ | ✅ | ✅ |
| `/api/documentos/enviar` | POST | ❌ | ❌ | ✅ | ❌ | ✅ |
| `/api/usuarios` | POST | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 📱 DASHBOARDS DETALLADOS

### Dashboard DOCENTE

#### Componentes Principales

1. **Card: Mi Clase de Hoy**
   - Muestra la clase programada para el día actual
   - Si hay clase:
     - Nombre del curso
     - Hora inicio - Hora fin
     - Aula
     - Botón "MARCAR ENTRADA" (si no ha marcado)
     - Botón "MARCAR SALIDA" (si ya marcó entrada)
   - Si no hay clase:
     - Mensaje: "No tienes clases programadas hoy"

2. **Card: Resumen del Mes**
   - Horas trabajadas (total del mes)
   - Monto estimado (calculado)
   - Asistencias: X/Y clases
   - Tardanzas: X
   - Faltas: X
   - Botón "Ver Detalle"

3. **Card: Documentos Pendientes**
   - Contador de documentos sin firmar
   - Lista de últimos 3 documentos
   - Botón "Ver Todos"

4. **Card: Trámites**
   - Trámites en proceso: X
   - Trámites aprobados: X
   - Botón "Ver Trámites"

5. **Lista: Notificaciones Recientes**
   - Últimas 5 notificaciones
   - Indicador de no leídas
   - Botón "Ver Todas"

#### Filtros Disponibles

- **Asistencias:**
  - Período académico
  - Mes
  - Estado (Presente/Tardanza/Falta)

- **Pagos:**
  - Período académico
  - Mes

- **Documentos:**
  - Tipo
  - Estado (Enviado/Visto/Firmado)
  - Fecha

- **Trámites:**
  - Tipo
  - Estado
  - Fecha

---

### Dashboard ÁREA ACADÉMICA

#### Componentes Principales

1. **Resumen del Período**
   - Horarios creados: X
   - Docentes con horario: X/Y
   - Conflictos detectados: X
   - Aulas utilizadas: X/Y

2. **Alertas**
   - Docentes sin horario asignado
   - Conflictos de horarios
   - Horarios próximos a vencer

3. **Horarios de Hoy**
   - Lista de todas las clases del día
   - Filtro por aula
   - Filtro por curso

4. **Acciones Rápidas**
   - Crear Horario
   - Ver Conflictos
   - Asignación Masiva
   - Exportar Reporte

#### Filtros Disponibles

- **Horarios:**
  - Período académico
  - Docente
  - Curso
  - Aula
  - Día de la semana
  - Estado

- **Búsqueda:**
  - Por nombre de docente
  - Por código de curso
  - Por nombre de aula

---

### Dashboard RRHH

#### Componentes Principales

1. **Resumen de Documentos**
   - Pendientes de firma: X
   - Firmados este mes: X
   - Vistos sin firmar: X
   - Tasa de firma: X%

2. **Resumen de Trámites**
   - Por revisar: X
   - Aprobados: X
   - Rechazados: X
   - En proceso: X

3. **Boletas Recibidas**
   - De Contabilidad: X
   - Enviadas a docentes: X
   - Pendientes de envío: X

4. **Estadísticas**
   - Gráfico de documentos por estado
   - Gráfico de trámites por tipo
   - Tiempo promedio de firma

#### Filtros Disponibles

- **Documentos:**
  - Docente
  - Tipo
  - Estado
  - Fecha de envío
  - Rango de fechas

- **Trámites:**
  - Docente
  - Tipo
  - Estado
  - Fecha

---

### Dashboard CONTABILIDAD

#### Componentes Principales

1. **Resumen Financiero del Mes**
   - Total a pagar: S/ X,XXX.XX
   - Boletas generadas: X/Y
   - Boletas firmadas: X/Y
   - Observaciones pendientes: X
   - Monto total descontado: S/ X,XXX.XX

2. **Gráfico de Pagos Mensuales**
   - Gráfico de barras
   - Comparación mes a mes
   - Proyección

3. **Observaciones**
   - Lista de docentes con observaciones
   - Estado de cada observación
   - Botón para revisar

4. **Acciones Rápidas**
   - Generar Boletas
   - Ver Asistencias
   - Exportar Reporte
   - Ajustar Pago

#### Filtros Disponibles

- **Pagos:**
  - Período académico
  - Mes
  - Docente
  - Estado de boleta
  - Rango de montos

- **Asistencias:**
  - Período académico
  - Mes
  - Docente
  - Estado
  - Rango de fechas

---

### Dashboard ADMINISTRADOR

#### Componentes Principales

1. **Resumen de Usuarios**
   - Activos: X
   - Inactivos: X
   - Bloqueados: X
   - Por rol (desglose)

2. **Actividad del Sistema**
   - Logins hoy: X
   - Acciones registradas: X
   - Errores: X
   - Uptime: X%

3. **Alertas del Sistema**
   - Usuarios bloqueados
   - Errores críticos
   - Advertencias

4. **Estadísticas Globales**
   - Estado del sistema
   - Estado de la BD
   - Espacio en disco
   - Memoria utilizada

5. **Acceso Rápido**
   - Enlaces a todos los módulos
   - Acceso directo a configuración
   - Logs del sistema

#### Filtros Disponibles

- **Auditoría:**
  - Usuario
  - Módulo
  - Acción
  - Fecha/hora
  - IP

- **Usuarios:**
  - Rol
  - Estado
  - Fecha de registro
  - Último login

---

## 🔄 FLUJOS DE TRABAJO PRINCIPALES

### Flujo 1: Login

```
1. Usuario accede a /login
2. Ingresa email y contraseña
3. Frontend valida formato
4. POST /api/auth/login
5. Backend valida credenciales
6. Genera token JWT
7. Devuelve token + datos usuario
8. Frontend guarda token
9. Redirige a dashboard según rol
10. Middleware valida token en cada petición
```

### Flujo 2: Marcar Asistencia

```
1. Docente ve "Mi Clase de Hoy"
2. Click en "MARCAR ENTRADA"
3. POST /api/asistencias/marcar-entrada
   Body: { horario_id: 123 }
4. Middleware valida token y permisos
5. Backend:
   - Busca horario
   - Obtiene hora actual
   - Calcula tardanza
   - Calcula monto
   - Guarda asistencia
6. Devuelve confirmación
7. Frontend muestra resultado
8. Al finalizar clase, marca salida
```

### Flujo 3: Generar Boletas

```
1. Contabilidad accede a módulo de pagos
2. Selecciona mes y período
3. Click en "GENERAR BOLETAS"
4. POST /api/pagos/generar-boletas
5. Backend:
   - Para cada docente:
     * Busca asistencias del mes
     * Calcula totales
     * Genera PDF
     * Genera Excel
     * Guarda boleta
6. Devuelve resumen
7. Contabilidad revisa
8. Envía a RRHH
9. RRHH distribuye a docentes
10. Docentes reciben notificación
11. Docentes revisan y firman
```

---

## 🗄️ MODELO DE DATOS PRINCIPAL

### Relaciones Clave

```
usuarios (1) ──< (N) usuarios_roles (N) >── (1) roles
usuarios (1) ──< (1) docentes
docentes (1) ──< (N) horarios
docentes (1) ──< (N) asistencias
docentes (1) ──< (N) boletas
horarios (1) ──< (N) asistencias
documentos (1) ──< (N) documentos_destinatarios (N) >── (1) docentes
docentes (1) ──< (N) tramites
usuarios (1) ──< (N) notificaciones
usuarios (1) ──< (N) auditoria
```

---

## 🛡️ SEGURIDAD

### Medidas de Seguridad

1. **Contraseñas:**
   - Encriptadas con BCrypt
   - Mínimo 6 caracteres
   - No se almacenan en texto plano

2. **Tokens JWT:**
   - Firma con algoritmo HS256
   - Expiración: 1 hora
   - Renovación automática

3. **HTTPS:**
   - Obligatorio en producción
   - Certificado SSL válido

4. **CORS:**
   - Solo dominios permitidos
   - Métodos permitidos: GET, POST, PUT, DELETE
   - Headers permitidos: Authorization, Content-Type

5. **Rate Limiting:**
   - 100 peticiones por minuto por usuario
   - Bloqueo temporal si se excede

6. **Validación:**
   - Validación en frontend (UX)
   - Validación en backend (seguridad)
   - Sanitización de inputs

7. **Auditoría:**
   - Registro de todas las acciones importantes
   - Logs de seguridad
   - Trazabilidad completa

---

## 📊 OPTIMIZACIONES

### Base de Datos

- Índices en campos de búsqueda frecuente
- Índices en foreign keys
- Índices compuestos para consultas complejas
- Particionamiento de tablas grandes (futuro)

### Backend

- Caché de consultas frecuentes (Redis - futuro)
- Paginación en listados grandes
- Lazy loading en relaciones JPA
- Consultas optimizadas (JOINs eficientes)

### Frontend

- Code splitting
- Lazy loading de componentes
- Caché de peticiones API
- Optimización de imágenes
- Compresión de assets

---

## 🧪 TESTING

### Estrategia de Testing

1. **Unit Tests:**
   - Servicios
   - Utilidades
   - Componentes React

2. **Integration Tests:**
   - Controllers
   - Repositories
   - Flujos completos

3. **E2E Tests:**
   - Flujos críticos del usuario
   - Login
   - Marcar asistencia
   - Generar boleta

### Cobertura Objetivo

- Backend: > 80%
- Frontend: > 70%
- Crítico: 100%

---

## 📈 MÉTRICAS Y MONITOREO

### Métricas a Monitorear

- Tiempo de respuesta de API
- Tasa de error
- Uptime del sistema
- Uso de recursos (CPU, memoria)
- Conexiones a BD
- Logins por día
- Acciones por usuario

### Herramientas

- Logs: Logback (Backend) + Console (Frontend)
- Monitoreo: Actuator (Spring Boot)
- Alertas: Email/SMS para errores críticos

---

**Última actualización:** 2024-11-30








