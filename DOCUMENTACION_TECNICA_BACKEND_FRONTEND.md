# DOCUMENTACIÓN TÉCNICA
## Sistema de Gestión Documental y Pagos para Docentes
### Estructura y Funcionamiento del Backend y Frontend

---

**PROYECTO:** Sistema de Gestión Documental y Pagos  
**INSTITUCIÓN:** Escuela Superior La Pontificia  
**FECHA:** Diciembre 2025

---

## ÍNDICE

1. [Arquitectura General](#1-arquitectura-general)
2. [Backend - Estructura y Funcionamiento](#2-backend---estructura-y-funcionamiento)
   - 2.1 [Estructura de Carpetas](#21-estructura-de-carpetas)
   - 2.2 [Configuración del Proyecto](#22-configuración-del-proyecto)
   - 2.3 [Capa de Entidades (Entities)](#23-capa-de-entidades-entities)
   - 2.4 [Capa de Repositorios (Repositories)](#24-capa-de-repositorios-repositories)
   - 2.5 [Capa de Servicios (Services)](#25-capa-de-servicios-services)
   - 2.6 [Capa de Controladores (Controllers)](#26-capa-de-controladores-controllers)
   - 2.7 [Capa de DTOs (Data Transfer Objects)](#27-capa-de-dtos-data-transfer-objects)
   - 2.8 [Configuración y Utilidades](#28-configuración-y-utilidades)
3. [Frontend - Estructura y Funcionamiento](#3-frontend---estructura-y-funcionamiento)
   - 3.1 [Estructura de Carpetas](#31-estructura-de-carpetas)
   - 3.2 [Configuración del Proyecto](#32-configuración-del-proyecto)
   - 3.3 [Páginas (App Router)](#33-páginas-app-router)
   - 3.4 [Componentes Reutilizables](#34-componentes-reutilizables)
   - 3.5 [Servicios de API](#35-servicios-de-api)
4. [Flujo de Comunicación](#4-flujo-de-comunicación)
5. [Configuraciones Importantes](#5-configuraciones-importantes)

---

## 1. ARQUITECTURA GENERAL

El sistema sigue una **arquitectura de 3 capas** con separación clara de responsabilidades:

```
┌─────────────────────────────────────────────────────────┐
│              FRONTEND (Next.js + React)                  │
│  • Interfaz de Usuario                                   │
│  • Componentes React                                     │
│  • Páginas y Rutas                                       │
│  • Servicios de API                                      │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/REST
                       │ JSON
┌──────────────────────▼──────────────────────────────────┐
│              BACKEND (Spring Boot + Java)                │
│  • Controladores REST                                    │
│  • Servicios de Negocio                                  │
│  • Repositorios                                          │
│  • Entidades JPA                                         │
└──────────────────────┬──────────────────────────────────┘
                       │ JPA/Hibernate
                       │ JDBC
┌──────────────────────▼──────────────────────────────────┐
│         BASE DE DATOS (PostgreSQL)                       │
│  • Tablas Relacionales                                   │
│  • Índices                                               │
│  • Relaciones Foreign Key                                │
└──────────────────────────────────────────────────────────┘
```

---

## 2. BACKEND - ESTRUCTURA Y FUNCIONAMIENTO

### 2.1 Estructura de Carpetas

```
backend/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/
│       │       └── pontificia/
│       │           └── elp/
│       │               ├── ElpApplication.java          # Clase principal
│       │               ├── config/                     # Configuraciones
│       │               │   ├── DataInitializer.java
│       │               │   ├── SecurityConfig.java
│       │               │   └── WebConfig.java
│       │               ├── controllers/                # Controladores REST
│       │               │   ├── AuthController.java
│       │               │   ├── HorarioController.java
│       │               │   ├── AsistenciaController.java
│       │               │   ├── PagoController.java
│       │               │   └── ... (15 controladores)
│       │               ├── services/                    # Lógica de negocio
│       │               │   ├── AuthService.java
│       │               │   ├── HorarioService.java
│       │               │   ├── AsistenciaService.java
│       │               │   └── ... (9 servicios)
│       │               ├── repositories/                # Acceso a datos
│       │               │   ├── UsuarioRepository.java
│       │               │   ├── HorarioRepository.java
│       │               │   └── ... (17 repositorios)
│       │               ├── entities/                    # Entidades JPA
│       │               │   ├── Usuario.java
│       │               │   ├── Docente.java
│       │               │   ├── Horario.java
│       │               │   └── ... (17 entidades)
│       │               ├── dto/                         # Objetos de transferencia
│       │               │   ├── LoginRequest.java
│       │               │   ├── HorarioRequest.java
│       │               │   └── ... (29 DTOs)
│       │               ├── middleware/                   # Filtros y middleware
│       │               │   └── JwtAuthenticationFilter.java
│       │               └── utils/                        # Utilidades
│       │                   ├── JwtUtil.java
│       │                   └── PasswordHashGenerator.java
│       └── resources/
│           ├── application.properties                   # Configuración
│           └── data.sql                                # Datos iniciales
├── pom.xml                                              # Dependencias Maven
└── README.md
```

### 2.2 Configuración del Proyecto

#### 2.2.1 ElpApplication.java

**Ubicación:** `backend/src/main/java/com/pontificia/elp/ElpApplication.java`

**Propósito:** Clase principal que inicia la aplicación Spring Boot.

```java
@SpringBootApplication
public class ElpApplication {
    public static void main(String[] args) {
        SpringApplication.run(ElpApplication.class, args);
    }
}
```

**Funcionalidad:**
- Anotación `@SpringBootApplication` que incluye:
  - `@Configuration`: Define beans de configuración
  - `@EnableAutoConfiguration`: Habilita auto-configuración de Spring Boot
  - `@ComponentScan`: Escanea componentes en el paquete y subpaquetes
- Inicia el servidor embebido Tomcat en el puerto 8080
- Carga todas las configuraciones y componentes

#### 2.2.2 pom.xml

**Ubicación:** `backend/pom.xml`

**Propósito:** Archivo de configuración de Maven que define las dependencias del proyecto.

**Dependencias Principales:**
- **Spring Boot Web**: Para crear APIs REST
- **Spring Boot Data JPA**: Para acceso a datos con JPA/Hibernate
- **Spring Boot Security**: Para autenticación y autorización
- **PostgreSQL Driver**: Conector para base de datos PostgreSQL
- **JWT (jjwt)**: Librería para manejo de tokens JWT
- **iText 7**: Para generación de PDFs
- **Lombok**: Para reducir código boilerplate

#### 2.2.3 application.properties

**Ubicación:** `backend/src/main/resources/application.properties`

**Propósito:** Archivo de configuración de Spring Boot.

**Configuraciones Principales:**
```properties
# Base de Datos
spring.datasource.url=jdbc:postgresql://localhost:5432/elp_sistema
spring.datasource.username=postgres
spring.datasource.password=password

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# JWT
jwt.secret=tu_clave_secreta_muy_larga_y_segura
jwt.expiration=3600000

# Servidor
server.port=8080
```

### 2.3 Capa de Entidades (Entities)

**Ubicación:** `backend/src/main/java/com/pontificia/elp/entities/`

**Propósito:** Representan las tablas de la base de datos como objetos Java usando JPA (Java Persistence API).

**Características:**
- Anotación `@Entity`: Marca la clase como entidad JPA
- Anotación `@Table`: Especifica el nombre de la tabla
- Anotación `@Id`: Marca el campo como clave primaria
- Anotación `@Column`: Mapea campos a columnas de la base de datos
- Anotaciones de relación: `@OneToOne`, `@OneToMany`, `@ManyToOne`, `@ManyToMany`

**Ejemplo: Usuario.java**

```java
@Entity
@Table(name = "usuarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario")
    private Integer idUsuario;
    
    @Column(name = "email", unique = true, nullable = false)
    private String email;
    
    @Column(name = "password", nullable = false)
    @JsonIgnore  // No serializar contraseña en JSON
    private String password;
    
    // ... más campos
}
```

**Entidades Principales:**
- `Usuario.java`: Usuarios del sistema
- `Docente.java`: Información específica de docentes
- `Horario.java`: Horarios de clases
- `Asistencia.java`: Registro de asistencias
- `Boleta.java`: Boletas de pago
- `Documento.java`: Documentos enviados
- `Tramite.java`: Trámites administrativos
- `Notificacion.java`: Notificaciones del sistema
- `Auditoria.java`: Registro de auditoría

### 2.4 Capa de Repositorios (Repositories)

**Ubicación:** `backend/src/main/java/com/pontificia/elp/repositories/`

**Propósito:** Abstraen el acceso a datos proporcionando métodos CRUD y consultas personalizadas.

**Características:**
- Extienden `JpaRepository<Entity, ID>` que proporciona métodos CRUD automáticos
- Métodos personalizados usando convenciones de nombres de Spring Data JPA
- Consultas personalizadas con `@Query` cuando es necesario

**Ejemplo: HorarioRepository.java**

```java
public interface HorarioRepository extends JpaRepository<Horario, Integer> {
    // Métodos automáticos: save(), findById(), findAll(), delete(), etc.
    
    // Métodos personalizados por convención de nombres
    List<Horario> findByDocenteId(Integer docenteId);
    List<Horario> findByCursoId(Integer cursoId);
    List<Horario> findByPeriodoId(Integer periodoId);
    
    // Consulta personalizada
    @Query("SELECT h FROM Horario h WHERE h.docente.idDocente = :docenteId " +
           "AND h.diaSemana = :diaSemana AND h.estado = 'Activo'")
    List<Horario> findHorariosActivosPorDocenteYDia(
        @Param("docenteId") Integer docenteId, 
        @Param("diaSemana") String diaSemana
    );
}
```

**Repositorios Principales:**
- `UsuarioRepository.java`: Operaciones con usuarios
- `DocenteRepository.java`: Operaciones con docentes
- `HorarioRepository.java`: Operaciones con horarios
- `AsistenciaRepository.java`: Operaciones con asistencias
- `BoletaRepository.java`: Operaciones con boletas
- `DocumentoRepository.java`: Operaciones con documentos
- `TramiteRepository.java`: Operaciones con trámites
- `NotificacionRepository.java`: Operaciones con notificaciones

### 2.5 Capa de Servicios (Services)

**Ubicación:** `backend/src/main/java/com/pontificia/elp/services/`

**Propósito:** Contienen la lógica de negocio del sistema. Orquestan operaciones, validan reglas de negocio y coordinan con repositorios.

**Características:**
- Anotación `@Service`: Marca la clase como servicio de Spring
- Anotación `@Autowired`: Inyección de dependencias (repositorios, otros servicios)
- Anotación `@Transactional`: Garantiza transaccionalidad en operaciones de base de datos

**Ejemplo: AsistenciaService.java**

```java
@Service
public class AsistenciaService {
    @Autowired
    private AsistenciaRepository asistenciaRepository;
    
    @Autowired
    private HorarioRepository horarioRepository;
    
    @Transactional
    public AsistenciaResponse marcarEntrada(Integer docenteId, 
                                           MarcarEntradaRequest request) {
        // 1. Validar que el horario existe
        Horario horario = horarioRepository.findById(request.getHorarioId())
            .orElseThrow(() -> new RuntimeException("Horario no encontrado"));
        
        // 2. Validar que el docente tiene permiso
        if (!horario.getDocente().getIdDocente().equals(docenteId)) {
            throw new RuntimeException("No tienes permiso para este horario");
        }
        
        // 3. Buscar o crear asistencia
        Asistencia asistencia = asistenciaRepository
            .findByDocenteIdAndHorarioIdAndFecha(docenteId, 
                                                 request.getHorarioId(), 
                                                 LocalDate.now())
            .orElse(new Asistencia());
        
        // 4. Calcular tardanza
        int minutosTardanza = calcularTardanza(
            horario.getHoraInicio(), 
            LocalTime.now()
        );
        
        // 5. Guardar asistencia
        asistencia.setHoraEntrada(LocalTime.now());
        asistencia.setMinutosTardanza(minutosTardanza);
        asistencia.setEstado(minutosTardanza > 5 ? 
                             EstadoAsistencia.Tardanza : 
                             EstadoAsistencia.Presente);
        
        asistencia = asistenciaRepository.save(asistencia);
        
        // 6. Retornar respuesta
        return convertirAResponse(asistencia);
    }
}
```

**Servicios Principales:**
- `AuthService.java`: Autenticación y autorización
- `HorarioService.java`: Lógica de gestión de horarios
- `AsistenciaService.java`: Lógica de asistencias y cálculos
- `PagoService.java`: Lógica de generación de boletas y pagos
- `DocumentoService.java`: Lógica de gestión documental
- `TramiteService.java`: Lógica de trámites administrativos
- `NotificacionService.java`: Lógica de notificaciones
- `PdfService.java`: Generación de PDFs
- `AuditoriaService.java`: Registro de auditoría

### 2.6 Capa de Controladores (Controllers)

**Ubicación:** `backend/src/main/java/com/pontificia/elp/controllers/`

**Propósito:** Reciben peticiones HTTP, las procesan y retornan respuestas. Son el punto de entrada de la API REST.

**Características:**
- Anotación `@RestController`: Marca la clase como controlador REST
- Anotación `@RequestMapping`: Define la ruta base del controlador
- Anotaciones de métodos HTTP: `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`
- Anotación `@Valid`: Valida los datos de entrada usando DTOs
- Anotación `@CrossOrigin`: Permite peticiones desde el frontend

**Ejemplo: AsistenciaController.java**

```java
@RestController
@RequestMapping("/api/asistencias")
@CrossOrigin(origins = "*")
public class AsistenciaController {
    @Autowired
    private AsistenciaService asistenciaService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @PostMapping("/marcar-entrada")
    public ResponseEntity<ApiResponse<AsistenciaResponse>> marcarEntrada(
            @Valid @RequestBody MarcarEntradaRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 1. Extraer ID del docente del token JWT
            Integer docenteId = obtenerDocenteId(httpRequest);
            
            // 2. Llamar al servicio
            AsistenciaResponse response = asistenciaService
                .marcarEntrada(docenteId, request);
            
            // 3. Retornar respuesta exitosa
            return ResponseEntity.ok(
                ApiResponse.success("Entrada marcada exitosamente", response)
            );
        } catch (RuntimeException e) {
            // 4. Retornar error
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(e.getMessage()));
        }
    }
    
    private Integer obtenerDocenteId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Token no encontrado");
        }
        String token = authHeader.substring(7);
        return jwtUtil.extractDocenteId(token);
    }
}
```

**Controladores Principales:**
- `AuthController.java`: Endpoints de autenticación (`/api/auth/*`)
- `HorarioController.java`: Endpoints de horarios (`/api/horarios/*`)
- `AsistenciaController.java`: Endpoints de asistencias (`/api/asistencias/*`)
- `PagoController.java`: Endpoints de pagos (`/api/pagos/*`)
- `DocumentoController.java`: Endpoints de documentos (`/api/documentos/*`)
- `TramiteController.java`: Endpoints de trámites (`/api/tramites/*`)
- `NotificacionController.java`: Endpoints de notificaciones (`/api/notificaciones/*`)
- `UsuarioController.java`: Endpoints de usuarios (`/api/usuarios/*`)
- `CatalogoController.java`: Endpoints de catálogos (`/api/catalogos/*`)

### 2.7 Capa de DTOs (Data Transfer Objects)

**Ubicación:** `backend/src/main/java/com/pontificia/elp/dto/`

**Propósito:** Objetos que transportan datos entre capas sin exponer entidades directamente. Mejoran la seguridad y controlan qué datos se exponen.

**Tipos de DTOs:**
- **Request DTOs**: Datos que llegan desde el frontend
- **Response DTOs**: Datos que se envían al frontend
- **ApiResponse**: Wrapper estándar para todas las respuestas

**Ejemplo: LoginRequest.java**

```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {
    @NotBlank(message = "El email es requerido")
    @Email(message = "El email debe ser válido")
    private String email;
    
    @NotBlank(message = "La contraseña es requerida")
    @Size(min = 6, message = "La contraseña debe tener al menos 6 caracteres")
    private String password;
}
```

**Ejemplo: ApiResponse.java**

```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {
    private boolean success;
    private String message;
    private T data;
    private List<ErrorDetail> errors;
    
    public static <T> ApiResponse<T> success(String message, T data) {
        return new ApiResponse<>(true, message, data, null);
    }
    
    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<>(false, message, null, null);
    }
}
```

**DTOs Principales:**
- `LoginRequest.java` / `LoginResponse.java`: Autenticación
- `HorarioRequest.java` / `HorarioResponse.java`: Horarios
- `MarcarEntradaRequest.java` / `AsistenciaResponse.java`: Asistencias
- `GenerarBoletaRequest.java` / `BoletaResponse.java`: Boletas
- `DocumentoRequest.java` / `DocumentoResponse.java`: Documentos
- `TramiteRequest.java` / `TramiteResponse.java`: Trámites

### 2.8 Configuración y Utilidades

#### 2.8.1 SecurityConfig.java

**Ubicación:** `backend/src/main/java/com/pontificia/elp/config/SecurityConfig.java`

**Propósito:** Configura la seguridad de Spring Security.

**Funcionalidades:**
- Configura CORS para permitir peticiones desde el frontend
- Deshabilita CSRF (no necesario para APIs REST con JWT)
- Configura autenticación stateless (sin sesiones)
- Permite acceso público a `/api/auth/**`
- Requiere autenticación para todas las demás rutas
- Agrega el filtro JWT antes del filtro de autenticación por defecto

#### 2.8.2 JwtAuthenticationFilter.java

**Ubicación:** `backend/src/main/java/com/pontificia/elp/middleware/JwtAuthenticationFilter.java`

**Propósito:** Filtro que intercepta todas las peticiones HTTP y valida el token JWT.

**Funcionalidad:**
1. Intercepta cada petición HTTP
2. Extrae el token del header `Authorization`
3. Valida el token usando `JwtUtil`
4. Si es válido, establece el contexto de autenticación
5. Si no es válido, rechaza la petición

#### 2.8.3 JwtUtil.java

**Ubicación:** `backend/src/main/java/com/pontificia/elp/utils/JwtUtil.java`

**Propósito:** Utilidades para generar y validar tokens JWT.

**Métodos Principales:**
- `generateToken(Usuario usuario)`: Genera un token JWT
- `validateToken(String token)`: Valida un token JWT
- `extractEmail(String token)`: Extrae el email del token
- `extractDocenteId(String token)`: Extrae el ID del docente del token

---

## 3. FRONTEND - ESTRUCTURA Y FUNCIONAMIENTO

### 3.1 Estructura de Carpetas

```
frontend/
├── src/
│   ├── app/                          # Páginas (Next.js App Router)
│   │   ├── layout.tsx                # Layout principal
│   │   ├── page.tsx                  # Página de inicio
│   │   ├── globals.css               # Estilos globales
│   │   ├── login/
│   │   │   └── page.tsx              # Página de login
│   │   ├── dashboard/
│   │   │   ├── docente/
│   │   │   │   └── page.tsx          # Dashboard docente
│   │   │   ├── rrhh/
│   │   │   │   └── page.tsx          # Dashboard RRHH
│   │   │   ├── contabilidad/
│   │   │   │   └── page.tsx          # Dashboard contabilidad
│   │   │   └── ... (más dashboards)
│   │   ├── horarios/
│   │   │   └── page.tsx              # Gestión de horarios
│   │   ├── asistencias/
│   │   │   └── page.tsx              # Mis asistencias
│   │   ├── pagos/
│   │   │   └── page.tsx              # Gestión de pagos
│   │   └── ... (más páginas)
│   ├── components/                   # Componentes reutilizables
│   │   ├── Navbar.tsx                # Barra de navegación
│   │   └── Notificaciones.tsx        # Componente de notificaciones
│   └── services/
│       └── api.ts                    # Servicio de API (Axios)
├── package.json                      # Dependencias npm
├── next.config.js                    # Configuración de Next.js
├── tailwind.config.js                # Configuración de Tailwind CSS
└── tsconfig.json                     # Configuración de TypeScript
```

### 3.2 Configuración del Proyecto

#### 3.2.1 package.json

**Ubicación:** `frontend/package.json`

**Propósito:** Define las dependencias y scripts del proyecto.

**Dependencias Principales:**
- **next**: Framework React para aplicaciones web
- **react**: Biblioteca para interfaces de usuario
- **react-dom**: Renderizado de React en el navegador
- **axios**: Cliente HTTP para peticiones API
- **tailwindcss**: Framework de estilos utility-first
- **typescript**: Lenguaje tipado para JavaScript

**Scripts:**
- `npm run dev`: Inicia servidor de desarrollo (puerto 3000)
- `npm run build`: Construye la aplicación para producción
- `npm start`: Inicia servidor de producción
- `npm run lint`: Ejecuta el linter

#### 3.2.2 next.config.js

**Ubicación:** `frontend/next.config.js`

**Propósito:** Configuración de Next.js.

**Configuraciones:**
- Configuración de imágenes
- Variables de entorno
- Configuración de compilación

#### 3.2.3 tailwind.config.js

**Ubicación:** `frontend/tailwind.config.js`

**Propósito:** Configuración de Tailwind CSS.

**Configuraciones:**
- Rutas de contenido (dónde buscar clases)
- Tema personalizado
- Plugins adicionales

### 3.3 Páginas (App Router)

**Ubicación:** `frontend/src/app/`

**Propósito:** Páginas del sistema usando el App Router de Next.js 14.

**Características:**
- Cada carpeta representa una ruta
- El archivo `page.tsx` dentro de una carpeta es la página de esa ruta
- `layout.tsx` define el layout compartido
- `globals.css` contiene estilos globales

#### 3.3.1 layout.tsx

**Ubicación:** `frontend/src/app/layout.tsx`

**Propósito:** Layout raíz que envuelve todas las páginas.

```typescript
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
```

#### 3.3.2 Páginas Principales

**login/page.tsx**
- **Ruta:** `/login`
- **Propósito:** Página de inicio de sesión
- **Funcionalidad:**
  - Formulario de login (email y contraseña)
  - Validación de campos
  - Llamada a API `/api/auth/login`
  - Almacenamiento de token en localStorage
  - Redirección según rol del usuario

**dashboard/docente/page.tsx**
- **Ruta:** `/dashboard/docente`
- **Propósito:** Dashboard del docente
- **Funcionalidad:**
  - Muestra "Mi Clase de Hoy"
  - Botones para marcar entrada/salida
  - Resumen del mes (horas trabajadas, monto estimado)
  - Accesos rápidos a documentos, trámites y boletas

**horarios/page.tsx**
- **Ruta:** `/horarios`
- **Propósito:** Gestión de horarios (Área Académica)
- **Funcionalidad:**
  - Lista de horarios con filtros
  - Crear nuevo horario (modal)
  - Editar horario existente
  - Eliminar horario
  - Validación de conflictos

**asistencias/page.tsx**
- **Ruta:** `/asistencias`
- **Propósito:** Mis asistencias (Docente)
- **Funcionalidad:**
  - Lista de asistencias del docente
  - Filtros por curso, mes, estado
  - Estadísticas (monto bruto, descuentos, monto neto)
  - Vista detallada por curso

**pagos/page.tsx**
- **Ruta:** `/pagos`
- **Propósito:** Gestión de pagos (Contabilidad)
- **Funcionalidad:**
  - Lista de boletas
  - Generar nueva boleta
  - Editar boleta existente
  - Descargar PDF
  - Enviar a RRHH

**documentos-gestion/page.tsx**
- **Ruta:** `/documentos-gestion`
- **Propósito:** Gestión de documentos (RRHH)
- **Funcionalidad:**
  - Subir documento PDF
  - Seleccionar destinatarios
  - Indicar si requiere firma
  - Enviar documento
  - Ver estado de documentos enviados

**tramites/page.tsx**
- **Ruta:** `/tramites`
- **Propósito:** Mis trámites (Docente)
- **Funcionalidad:**
  - Crear nuevo trámite
  - Adjuntar archivos
  - Ver estado de trámites
  - Ver respuestas de RRHH

### 3.4 Componentes Reutilizables

**Ubicación:** `frontend/src/components/`

#### 3.4.1 Navbar.tsx

**Propósito:** Barra de navegación del sistema.

**Funcionalidad:**
- Muestra el nombre del usuario
- Menú de navegación según rol
- Botón de notificaciones con contador
- Botón de cerrar sesión
- Responsive (se adapta a móviles)

**Características:**
- Usa `useRouter` de Next.js para navegación
- Obtiene el rol del usuario del token JWT
- Muestra diferentes opciones según el rol

#### 3.4.2 Notificaciones.tsx

**Propósito:** Componente para mostrar notificaciones.

**Funcionalidad:**
- Dropdown con lista de notificaciones
- Contador de notificaciones no leídas
- Marcar notificación como leída
- Marcar todas como leídas
- Auto-refresh de notificaciones

**Características:**
- Usa `useState` para estado local
- Usa `useEffect` para cargar notificaciones periódicamente
- Integración con API `/api/notificaciones`

### 3.5 Servicios de API

#### 3.5.1 api.ts

**Ubicación:** `frontend/src/services/api.ts`

**Propósito:** Configuración centralizada de Axios para todas las peticiones HTTP.

**Funcionalidad:**

```typescript
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

**Características:**
- **Base URL configurable**: Usa variable de entorno o valor por defecto
- **Interceptor de Request**: Agrega automáticamente el token JWT a todas las peticiones
- **Interceptor de Response**: Maneja errores 401 (no autorizado) redirigiendo al login
- **Uso en componentes**: `import api from '@/services/api'` y luego `api.get()`, `api.post()`, etc.

**Ejemplo de Uso:**

```typescript
// En un componente
import api from '@/services/api';

const cargarHorarios = async () => {
  try {
    const response = await api.get('/horarios');
    setHorarios(response.data.data);
  } catch (error) {
    console.error('Error al cargar horarios:', error);
  }
};
```

---

## 4. FLUJO DE COMUNICACIÓN

### 4.1 Flujo de Autenticación

```
1. Usuario ingresa email y contraseña en /login
   │
2. Frontend envía POST /api/auth/login
   │
3. Backend (AuthController) recibe la petición
   │
4. AuthService valida credenciales
   │
5. AuthService genera token JWT
   │
6. Backend retorna token y datos del usuario
   │
7. Frontend almacena token en localStorage
   │
8. Frontend redirige según rol del usuario
```

### 4.2 Flujo de Petición Autenticada

```
1. Usuario realiza acción (ej: marcar asistencia)
   │
2. Frontend llama a api.post('/asistencias/marcar-entrada', data)
   │
3. Interceptor de Axios agrega token al header Authorization
   │
4. Petición HTTP llega al backend
   │
5. JwtAuthenticationFilter intercepta la petición
   │
6. Filtro valida el token JWT
   │
7. Si es válido, permite el acceso al controlador
   │
8. Controlador llama al servicio
   │
9. Servicio ejecuta lógica de negocio
   │
10. Servicio guarda datos en base de datos (vía repositorio)
   │
11. Servicio retorna respuesta
   │
12. Controlador envía respuesta JSON al frontend
   │
13. Frontend actualiza la interfaz
```

### 4.3 Flujo de Marcar Asistencia (Ejemplo Completo)

```
DOCENTE                    FRONTEND                  BACKEND                    BASE DE DATOS
   │                          │                         │                            │
   │──Click "Marcar Entrada"─▶│                         │                            │
   │                          │                         │                            │
   │                          │──POST /api/asistencias/ │                            │
   │                          │   marcar-entrada        │                            │
   │                          │   (Token JWT)           │                            │
   │                          │                         │                            │
   │                          │                         │──JwtAuthenticationFilter──▶│
   │                          │                         │  (Valida token)             │
   │                          │                         │                            │
   │                          │                         │──AsistenciaController──────▶│
   │                          │                         │  (Extrae docenteId)        │
   │                          │                         │                            │
   │                          │                         │──AsistenciaService─────────▶│
   │                          │                         │  marcarEntrada()           │
   │                          │                         │                            │
   │                          │                         │──HorarioRepository────────▶│
   │                          │                         │  findById()                │
   │                          │                         │                            │
   │                          │                         │◀──Horario───────────────────│
   │                          │                         │                            │
   │                          │                         │──Calcular tardanza─────────│
   │                          │                         │                            │
   │                          │                         │──AsistenciaRepository─────▶│
   │                          │                         │  save()                    │
   │                          │                         │                            │
   │                          │                         │                            │──INSERT
   │                          │                         │                            │  asistencia
   │                          │                         │                            │
   │                          │                         │◀──Asistencia────────────────│
   │                          │                         │                            │
   │                          │                         │──Convertir a Response──────│
   │                          │                         │                            │
   │                          │◀──Response JSON─────────│                            │
   │                          │  {success: true, ...}   │                            │
   │                          │                         │                            │
   │◀──"Entrada marcada"──────│                         │                            │
   │                          │                         │                            │
```

---

## 5. CONFIGURACIONES IMPORTANTES

### 5.1 Variables de Entorno

#### Backend (application.properties)

```properties
# Base de Datos
spring.datasource.url=jdbc:postgresql://localhost:5432/elp_sistema
spring.datasource.username=postgres
spring.datasource.password=tu_password

# JWT
jwt.secret=tu_clave_secreta_muy_larga_y_segura_debe_ser_minimo_256_bits
jwt.expiration=3600000  # 1 hora en milisegundos

# Servidor
server.port=8080

# CORS (ya configurado en SecurityConfig)
# Permite peticiones desde http://localhost:3000
```

#### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### 5.2 CORS (Cross-Origin Resource Sharing)

**Configuración en Backend:** `SecurityConfig.java`

```java
configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000"));
configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE"));
configuration.setAllowCredentials(true);
```

**Propósito:** Permite que el frontend (puerto 3000) haga peticiones al backend (puerto 8080).

### 5.3 Autenticación JWT

**Flujo:**
1. Usuario hace login → Backend genera token JWT
2. Frontend almacena token en `localStorage`
3. Cada petición incluye token en header: `Authorization: Bearer <token>`
4. Backend valida token en cada petición
5. Si token expira o es inválido → Frontend redirige a login

**Configuración:**
- **Secret Key**: Debe ser segura y larga (mínimo 256 bits)
- **Expiración**: 1 hora por defecto
- **Algoritmo**: HS256

### 5.4 Base de Datos

**Configuración:**
- **SGBD**: PostgreSQL 14
- **Puerto**: 5432
- **Nombre de BD**: elp_sistema
- **Usuario**: postgres (o el que configures)

**Scripts SQL:**
- `database/schema.sql`: Crea todas las tablas
- `database/data.sql`: Inserta datos iniciales
- `backend/src/main/resources/data.sql`: Datos adicionales

### 5.5 Almacenamiento de Archivos

**Ubicación:** `backend/uploads/`

**Estructura:**
```
backend/uploads/
├── documentos/          # Documentos PDF enviados
├── tramites/            # Archivos adjuntos de trámites
└── boletas/             # Boletas generadas en PDF
```

**Configuración:** Los archivos se guardan en el sistema de archivos local del servidor.

---

## RESUMEN

### Backend (Spring Boot)
- **Arquitectura**: 3 capas (Controllers → Services → Repositories)
- **Base de Datos**: PostgreSQL con JPA/Hibernate
- **Autenticación**: JWT con Spring Security
- **API**: RESTful con JSON
- **Puerto**: 8080

### Frontend (Next.js)
- **Framework**: Next.js 14 con App Router
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS
- **HTTP Client**: Axios
- **Puerto**: 3000

### Comunicación
- **Protocolo**: HTTP/HTTPS
- **Formato**: JSON
- **Autenticación**: JWT en header Authorization
- **CORS**: Configurado para permitir comunicación entre puertos

---

**FIN DEL DOCUMENTO**

*Documento generado: Diciembre 2025*  
*Versión: 1.0*  
*Equipo de Desarrollo: FRAY LUIS LAGOS CARHUAS, XIOMILU TORRES MALLQUI, CLEYDI ERIQUEZ QUISPE*

