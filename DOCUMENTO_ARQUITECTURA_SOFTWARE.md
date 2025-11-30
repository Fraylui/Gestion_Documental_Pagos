# DOCUMENTO DE ARQUITECTURA DE SOFTWARE
## Sistema de Gestión Documental y Pagos para Docentes
### Escuela Superior La Pontificia

---

**CURSO:** Arquitectura de Software  
**SEMESTRE:** 2025-2  
**FECHA DE ENTREGA:** Semana 15  
**MODALIDAD:** Entrega por Equipo de Trabajo

---

## CARÁTULA

```
═══════════════════════════════════════════════════════════════════
    ESCUELA SUPERIOR LA PONTIFICIA
    FACULTAD DE INGENIERÍA DE SISTEMAS E INFORMÁTICA
═══════════════════════════════════════════════════════════════════

                    DOCUMENTO DE ARQUITECTURA DE SOFTWARE

    Sistema de Gestión Documental y Pagos para Docentes

═══════════════════════════════════════════════════════════════════

EQUIPO DE TRABAJO:

    • FRAY LUIS LAGOS CARHUAS
    • XIOMILU TORRES MALLQUI
    • CLEYDI ERIQUEZ QUISPE

═══════════════════════════════════════════════════════════════════

CURSO:          Arquitectura de Software
DOCENTE:        [Nombre del Docente]
SEMESTRE:       2025-2
FECHA:          Diciembre 2025

═══════════════════════════════════════════════════════════════════
```

---

## ÍNDICE

1. [Responsables - Roles y Responsabilidades](#1-responsables---roles-y-responsabilidades)
2. [Introducción - Escenario](#2-introducción---escenario)
3. [Diagrama de Contexto](#3-diagrama-de-contexto)
4. [Solución Sistema](#4-solución-sistema)
5. [Diagrama de Infraestructura](#5-diagrama-de-infraestructura)
6. [Vistas](#6-vistas)
   - 6.1 [Vista Lógica](#61-vista-lógica)
   - 6.2 [Vista de Comportamiento](#62-vista-de-comportamiento)
   - 6.3 [Vista Física](#63-vista-física)
7. [Interfases](#7-interfases)
   - 7.1 [Diagrama de Interfases](#71-diagrama-de-interfases)
   - 7.2 [Estructura de Datos de las Interfases](#72-estructura-de-datos-de-las-interfases)
8. [Fundamentos de Arquitectura](#8-fundamentos-de-arquitectura)
   - 8.1 [Estilo Arquitectónico](#81-estilo-arquitectónico)
   - 8.2 [Frameworks](#82-frameworks)
   - 8.3 [Patrones de Diseño](#83-patrones-de-diseño)
9. [Anexos](#9-anexos)
   - 9.1 [Modelo de Datos](#91-modelo-de-datos)
   - 9.2 [Modelo de Procesos](#92-modelo-de-procesos)

---

## 1. RESPONSABLES - ROLES Y RESPONSABILIDADES

### 1.1 Equipo de Desarrollo

| Rol | Responsable | Responsabilidades |
|-----|-------------|-------------------|
| **Arquitecto de Software** | FRAY LUIS LAGOS CARHUAS | • Diseño de la arquitectura general del sistema<br>• Definición de patrones y estándares<br>• Toma de decisiones técnicas<br>• Revisión de diseño de componentes |
| **Desarrollador Backend** | XIOMILU TORRES MALLQUI | • Implementación de APIs REST<br>• Desarrollo de servicios de negocio<br>• Gestión de base de datos<br>• Implementación de seguridad |
| **Desarrollador Frontend** | CLEYDI ERIQUEZ QUISPE | • Desarrollo de interfaces de usuario<br>• Implementación de componentes React<br>• Integración con APIs<br>• Experiencia de usuario (UX) |

### 1.2 Stakeholders

| Rol | Organización | Responsabilidades |
|-----|--------------|-------------------|
| **Cliente** | Escuela Superior La Pontificia | • Definición de requerimientos<br>• Validación de funcionalidades<br>• Aprobación de entregables |
| **Docente Asesor** | Escuela Superior La Pontificia | • Supervisión técnica<br>• Revisión de arquitectura<br>• Validación de buenas prácticas |

---

## 2. INTRODUCCIÓN - ESCENARIO

### 2.1 Descripción del Escenario de Negocio

La **Escuela Superior La Pontificia** es una institución educativa que gestiona un gran número de docentes y requiere administrar eficientemente diversos procesos administrativos relacionados con:

- **Control de Asistencias**: Registro diario de entrada y salida de docentes, cálculo de tardanzas y horas trabajadas.
- **Gestión de Pagos**: Cálculo automático de pagos mensuales basado en asistencias, generación de boletas de pago y seguimiento de estados.
- **Gestión Documental**: Envío masivo de documentos a docentes, implementación de firmas digitales y seguimiento de documentos.
- **Gestión de Trámites**: Procesamiento de solicitudes administrativas de docentes con seguimiento de estados y respuestas oficiales.
- **Administración Académica**: Gestión de horarios, períodos académicos, cursos y asignación de docentes.

**Problemas Identificados:**
- Procesos manuales propensos a errores
- Falta de trazabilidad en documentos y trámites
- Cálculos complejos de pagos realizados manualmente
- Comunicación asíncrona entre áreas administrativas
- Ausencia de un sistema centralizado de información

### 2.2 Solución Propuesta

Se propone desarrollar un **Sistema de Gestión Documental y Pagos para Docentes** que automatice y optimice todos los procesos administrativos mediante una aplicación web de arquitectura distribuida.

**Características Principales:**
- **Arquitectura de 3 Capas**: Separación clara entre presentación, lógica de negocio y datos
- **API REST**: Comunicación estándar entre frontend y backend
- **Autenticación JWT**: Seguridad robusta con tokens
- **Base de Datos Relacional**: Almacenamiento estructurado y consistente
- **Interfaz Moderna**: Experiencia de usuario intuitiva y responsiva

**Beneficios Esperados:**
- Reducción del 80% en tiempo de procesamiento de pagos
- Eliminación de errores en cálculos manuales
- Trazabilidad completa de documentos y trámites
- Mejora en la comunicación entre áreas
- Cumplimiento de normativa legal (firmas digitales)

---

## 3. DIAGRAMA DE CONTEXO

```
                    DIAGRAMA DE CONTEXTO DEL SISTEMA

┌─────────────────────────────────────────────────────────────────┐
│                    ACTORES EXTERNOS                              │
└─────────────────────────────────────────────────────────────────┘

    ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
    │   DOCENTE    │      │     RRHH     │      │ CONTABILIDAD │
    │              │      │              │      │              │
    │ • Marcar     │      │ • Gestionar  │      │ • Generar    │
    │   asistencia │      │   documentos │      │   boletas    │
    │ • Ver        │      │ • Responder  │      │ • Calcular   │
    │   boletas    │      │   trámites   │      │   pagos      │
    │ • Firmar     │      │ • Distribuir │      │ • Enviar a   │
    │   documentos │      │   boletas    │      │   RRHH       │
    └──────┬───────┘      └──────┬───────┘      └──────┬───────┘
           │                     │                      │
           │                     │                      │
    ┌──────▼─────────────────────▼──────────────────────▼───────┐
    │                                                              │
    │         SISTEMA DE GESTIÓN DOCUMENTAL Y PAGOS              │
    │                                                              │
    │  ┌────────────────────────────────────────────────────┐    │
    │  │              CAPA DE PRESENTACIÓN                  │    │
    │  │         (Frontend - Next.js + React)               │    │
    │  │  • Interfaces de usuario                           │    │
    │  │  • Componentes React                               │    │
    │  │  • Gestión de estado                               │    │
    │  └──────────────────┬────────────────────────────────┘    │
    │                      │ HTTP/REST                            │
    │  ┌───────────────────▼────────────────────────────────┐    │
    │  │            CAPA DE LÓGICA DE NEGOCIO                │    │
    │  │         (Backend - Spring Boot + Java)              │    │
    │  │  • Controladores REST                               │    │
    │  │  • Servicios de negocio                             │    │
    │  │  • Validaciones                                     │    │
    │  │  • Autenticación y autorización                     │    │
    │  └───────────────────┬────────────────────────────────┘    │
    │                      │ JPA/Hibernate                        │
    │  ┌───────────────────▼────────────────────────────────┐    │
    │  │            CAPA DE PERSISTENCIA                     │    │
    │  │         (Base de Datos - PostgreSQL)                │    │
    │  │  • Tablas relacionales                              │    │
    │  │  • Índices                                          │    │
    │  │  • Relaciones                                       │    │
    │  └────────────────────────────────────────────────────┘    │
    │                                                              │
    └──────────────────────────────────────────────────────────────┘
           │
           │
    ┌──────▼───────┐
    │   ALMACEN    │
    │   ARCHIVOS   │
    │              │
    │ • PDFs       │
    │ • Documentos │
    │ • Boletas    │
    └──────────────┘

    ┌──────────────┐      ┌──────────────┐
    │   ACADÉMICA  │      │ ADMINISTRADOR│
    │              │      │   GENERAL    │
    │ • Gestionar │      │              │
    │   horarios   │      │ • Gestionar │
    │ • Ver        │      │   usuarios  │
    │   asistencias│      │ • Auditoría  │
    └──────┬───────┘      └──────┬───────┘
           │                     │
           └──────────┬───────────┘
                      │
           ┌──────────▼──────────┐
           │   SISTEMA (cont.)    │
           └──────────────────────┘
```

**Descripción del Diagrama:**
- **Actores Externos**: Representan los diferentes tipos de usuarios del sistema (Docente, RRHH, Contabilidad, Área Académica, Administrador General).
- **Sistema Central**: Contiene las tres capas principales (Presentación, Lógica, Persistencia).
- **Almacén de Archivos**: Sistema de archivos para almacenar documentos PDF y boletas generadas.
- **Flujos de Comunicación**: Los actores interactúan con el sistema a través de interfaces web, el sistema procesa las solicitudes y almacena/recupera información de la base de datos.

---

## 4. SOLUCIÓN SISTEMA

### 4.1 Descripción General del Sistema

El **Sistema de Gestión Documental y Pagos para Docentes** es una aplicación web de arquitectura distribuida que automatiza los procesos administrativos de la Escuela Superior La Pontificia.

**Componentes Principales:**

1. **Frontend (Capa de Presentación)**
   - Framework: Next.js 14 con React 18
   - Lenguaje: TypeScript
   - Estilos: Tailwind CSS
   - Características:
     - Interfaz de usuario moderna y responsiva
     - Componentes reutilizables
     - Gestión de estado con React Hooks
     - Enrutamiento del lado del cliente
     - Comunicación con backend mediante HTTP/REST

2. **Backend (Capa de Lógica de Negocio)**
   - Framework: Spring Boot 3.2.0
   - Lenguaje: Java 17
   - Características:
     - API REST para comunicación con frontend
     - Servicios de negocio encapsulando lógica
     - Validación de datos de entrada
     - Autenticación y autorización con JWT
     - Manejo de excepciones centralizado
     - Generación de PDFs con iText 7

3. **Base de Datos (Capa de Persistencia)**
   - SGBD: PostgreSQL 14
   - Características:
     - Modelo relacional normalizado
     - Integridad referencial mediante foreign keys
     - Índices para optimización de consultas
     - Transacciones ACID

4. **Almacenamiento de Archivos**
   - Sistema de archivos local del servidor
   - Almacenamiento de documentos PDF
   - Almacenamiento de boletas generadas
   - Almacenamiento de archivos adjuntos de trámites

### 4.2 Módulos del Sistema

```
                    MÓDULOS DEL SISTEMA

┌─────────────────────────────────────────────────────────────┐
│                  MÓDULO DE AUTENTICACIÓN                    │
│  • Login/Logout                                             │
│  • Validación de tokens JWT                                 │
│  • Gestión de sesiones                                      │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                     │
┌───────▼────────┐  ┌───────▼────────┐  ┌───────▼────────┐
│   MÓDULO DE   │  │   MÓDULO DE    │  │   MÓDULO DE   │
│   HORARIOS    │  │  ASISTENCIAS   │  │    PAGOS      │
│               │  │                │  │               │
│ • CRUD        │  │ • Marcar       │  │ • Calcular    │
│ • Validación  │  │   entrada/salida│  │ • Generar     │
│ • Conflictos  │  │ • Calcular     │  │   boletas     │
│               │  │   tardanzas    │  │ • PDF         │
└───────────────┘  └────────────────┘  └───────────────┘
        │                   │                     │
        └───────────────────┼───────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                     │
┌───────▼────────┐  ┌───────▼────────┐  ┌───────▼────────┐
│   MÓDULO DE   │  │   MÓDULO DE    │  │   MÓDULO DE   │
│  DOCUMENTOS   │  │   TRÁMITES     │  │ NOTIFICACIONES│
│               │  │                │  │               │
│ • Subir       │  │ • Crear        │  │ • Generar     │
│ • Enviar      │  │ • Responder     │  │ • Distribuir  │
│ • Firma       │  │ • Seguimiento  │  │ • Leer        │
│   digital     │  │                │  │               │
└───────────────┘  └────────────────┘  └───────────────┘
                            │
                    ┌───────▼────────┐
                    │   MÓDULO DE    │
                    │   AUDITORÍA    │
                    │                │
                    │ • Registrar    │
                    │ • Consultar    │
                    │ • Reportes     │
                    └────────────────┘
```

---

## 5. DIAGRAMA DE INFRAESTRUCTURA

```
                    DIAGRAMA DE INFRAESTRUCTURA

┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE CLIENTE                              │
│                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐   │
│  │  Navegador   │    │  Navegador   │    │  Navegador   │   │
│  │   Chrome     │    │   Firefox    │    │    Edge      │   │
│  │              │    │              │    │              │   │
│  │  HTTP/HTTPS  │    │  HTTP/HTTPS  │    │  HTTP/HTTPS  │   │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘   │
│         │                   │                    │           │
└─────────┼───────────────────┼────────────────────┼───────────┘
          │                   │                    │
          │                   │                    │
          └───────────────────┼────────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │   LOAD BALANCER   │
                    │     (Nginx)       │
                    │   Puerto 80/443   │
                    └─────────┬─────────┘
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
┌─────────▼─────────┐  ┌─────▼──────┐  ┌────────▼─────────┐
│  SERVIDOR WEB      │  │ SERVIDOR   │  │ SERVIDOR WEB     │
│  (Frontend)        │  │ WEB        │  │ (Frontend)       │
│                    │  │ (Frontend) │  │                  │
│  Next.js           │  │ Next.js    │  │ Next.js          │
│  Puerto 3000       │  │ Puerto 3001│  │ Puerto 3002      │
│                    │  │            │  │                  │
│  • SSR             │  │ • SSR      │  │ • SSR            │
│  • Componentes    │  │ • Componentes│ │ • Componentes    │
│  • API Routes      │  │ • API Routes│ │ • API Routes     │
└─────────┬─────────┘  └─────┬──────┘  └────────┬─────────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │   API GATEWAY      │
                    │   (Spring Cloud)   │
                    │   Puerto 8080     │
                    └─────────┬─────────┘
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
┌─────────▼─────────┐  ┌─────▼──────┐  ┌────────▼─────────┐
│  SERVIDOR APP     │  │ SERVIDOR   │  │ SERVIDOR APP     │
│  (Backend)        │  │ APP        │  │ (Backend)        │
│                   │  │ (Backend)  │  │                  │
│  Spring Boot      │  │ Spring Boot│  │ Spring Boot      │
│  Puerto 8081      │  │ Puerto 8082│  │ Puerto 8083      │
│                   │  │            │  │                  │
│  • REST API       │  │ • REST API │  │ • REST API       │
│  • Servicios      │  │ • Servicios│  │ • Servicios      │
│  • JWT            │  │ • JWT      │  │ • JWT            │
└─────────┬─────────┘  └─────┬──────┘  └────────┬─────────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │   BASE DE DATOS   │
                    │                   │
                    │  PostgreSQL 14    │
                    │  Puerto 5432      │
                    │                   │
                    │  • Master DB      │
                    │  • Replicación    │
                    │  • Backup         │
                    └───────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │  ALMACENAMIENTO   │
                    │                   │
                    │  Sistema de       │
                    │  Archivos         │
                    │                   │
                    │  • Documentos PDF │
                    │  • Boletas        │
                    │  • Adjuntos      │
                    └───────────────────┘
```

**Descripción de la Infraestructura:**

1. **Capa de Cliente**: Navegadores web que acceden al sistema mediante HTTP/HTTPS.

2. **Load Balancer (Nginx)**: Distribuye el tráfico entre múltiples instancias del frontend para alta disponibilidad.

3. **Servidores Web (Frontend)**: Múltiples instancias de Next.js ejecutándose en diferentes puertos para escalabilidad horizontal.

4. **API Gateway**: Punto de entrada único para todas las peticiones al backend, maneja autenticación, rate limiting y enrutamiento.

5. **Servidores de Aplicación (Backend)**: Múltiples instancias de Spring Boot para procesar peticiones en paralelo.

6. **Base de Datos**: PostgreSQL con configuración de alta disponibilidad (master-slave replication).

7. **Almacenamiento**: Sistema de archivos para documentos y archivos generados.

**Tecnologías de Soporte:**
- **Docker**: Contenedorización de aplicaciones
- **Kubernetes**: Orquestación de contenedores (opcional para producción)
- **Redis**: Cache en memoria para sesiones y datos frecuentes
- **Elasticsearch**: Búsqueda y análisis de logs (opcional)

---

## 6. VISTAS

### 6.1 Vista Lógica

La vista lógica describe la organización del sistema en términos de módulos, componentes y sus relaciones.

```
                    VISTA LÓGICA - MÓDULOS Y COMPONENTES

┌─────────────────────────────────────────────────────────────────┐
│                    MÓDULO DE AUTENTICACIÓN                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │ AuthController│  │ AuthService  │  │  JwtUtil      │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│         │                 │                    │                │
│         └─────────────────┼────────────────────┘                │
│                           │                                     │
│                  ┌─────────▼─────────┐                         │
│                  │ UsuarioRepository  │                         │
│                  └────────────────────┘                         │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    MÓDULO DE HORARIOS                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │HorarioController││HorarioService│  │HorarioRepository│      │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│         │                 │                    │                │
│         └─────────────────┼────────────────────┘                │
│                           │                                     │
│         ┌─────────────────┼─────────────────┐                   │
│         │                 │                 │                   │
│  ┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐           │
│  │DocenteRepo  │  │CursoRepo    │  │PeriodoRepo  │           │
│  └─────────────┘  └────────────┘  └────────────┘           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    MÓDULO DE ASISTENCIAS                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │AsistenciaController││AsistenciaService││AsistenciaRepository││
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│         │                 │                    │                │
│         └─────────────────┼────────────────────┘                │
│                           │                                     │
│                  ┌─────────▼─────────┐                         │
│                  │ HorarioRepository │                         │
│                  └───────────────────┘                         │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    MÓDULO DE PAGOS                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │PagoController│  │ PagoService  │  │PdfService    │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│         │                 │                    │                │
│         └─────────────────┼────────────────────┘                │
│                           │                                     │
│         ┌─────────────────┼─────────────────┐                   │
│         │                 │                 │                   │
│  ┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐           │
│  │BoletaRepo   │  │AsistenciaRepo│  │DocenteRepo   │           │
│  └─────────────┘  └─────────────┘  └─────────────┘           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    MÓDULO DE DOCUMENTOS                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │DocumentoController││DocumentoService││DocumentoRepository│  │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│         │                 │                    │                │
│         └─────────────────┼────────────────────┘                │
│                           │                                     │
│                  ┌─────────▼─────────┐                         │
│                  │ FileStorageService │                         │
│                  └───────────────────┘                         │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    MÓDULO DE TRÁMITES                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │TramiteController││TramiteService││TramiteRepository│       │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│         │                 │                    │                │
│         └─────────────────┼────────────────────┘                │
│                           │                                     │
│                  ┌─────────▼─────────┐                         │
│                  │ NotificacionService│                         │
│                  └───────────────────┘                         │
└─────────────────────────────────────────────────────────────────┘
```

**Descripción de Componentes:**

- **Controllers**: Reciben peticiones HTTP, validan entrada, invocan servicios y retornan respuestas.
- **Services**: Contienen la lógica de negocio, orquestan operaciones y coordinan con repositorios.
- **Repositories**: Abstraen el acceso a datos, proporcionan métodos CRUD y consultas personalizadas.
- **Utils**: Utilidades compartidas (JWT, generación de PDFs, hash de contraseñas).

### 6.2 Vista de Comportamiento

La vista de comportamiento describe las interacciones entre los módulos mediante diagramas de secuencia.

#### 6.2.1 Diagrama de Secuencia - Proceso de Marcar Asistencia

```
Docente    Frontend      AuthFilter    AsistenciaController    AsistenciaService    HorarioRepository    AsistenciaRepository    BaseDatos
   │           │              │                 │                        │                    │                      │                    │
   │──Login───▶│              │                 │                        │                    │                      │                    │
   │           │──POST /auth/login──▶│           │                        │                    │                      │                    │
   │           │              │──Validate──────▶│                        │                    │                      │                    │
   │           │              │                 │──authenticate──────────▶│                    │                      │                    │
   │           │              │                 │                        │──findByEmail───────▶│                      │                    │
   │           │              │                 │                        │                    │──SELECT──────────────▶│
   │           │              │                 │                        │                    │◀──Usuario─────────────│
   │           │              │                 │                        │◀──Usuario───────────│                      │                    │
   │           │              │                 │◀──Token JWT────────────│                    │                      │                    │
   │           │◀──Token──────│                 │                        │                    │                      │                    │
   │◀──Token───│              │                 │                        │                    │                      │                    │
   │           │              │                 │                        │                    │                      │                    │
   │──Marcar Entrada──▶│              │                 │                        │                    │                      │                    │
   │           │──POST /asistencias/marcar-entrada──▶│                        │                    │                      │                    │
   │           │  (Token JWT) │                 │                        │                    │                      │                    │
   │           │              │──Validate Token─▶│                        │                    │                      │                    │
   │           │              │                 │──marcarEntrada──────────▶│                    │                      │                    │
   │           │              │                 │                        │──findById──────────▶│                      │                    │
   │           │              │                 │                        │                    │──SELECT──────────────▶│
   │           │              │                 │                        │                    │◀──Horario─────────────│
   │           │              │                 │                        │◀──Horario───────────│                      │                    │
   │           │              │                 │                        │──calcularTardanza───│                      │                    │
   │           │              │                 │                        │──save───────────────▶│                      │                    │
   │           │              │                 │                        │                    │──INSERT──────────────▶│
   │           │              │                 │                        │                    │◀──Asistencia──────────│
   │           │              │                 │                        │◀──Asistencia────────│                      │                    │
   │           │              │                 │◀──AsistenciaResponse──│                        │                    │                      │                    │
   │           │◀──Response───│                 │                        │                    │                      │                    │
   │◀──Confirmación───│              │                 │                        │                    │                      │                    │
```

#### 6.2.2 Diagrama de Secuencia - Proceso de Generar Boleta

```
Contabilidad    Frontend    PagoController    PagoService    AsistenciaRepository    BoletaRepository    PdfService    BaseDatos
     │              │              │                │                  │                    │                │            │
     │──Generar Boleta──▶│              │                │                  │                    │                │            │
     │              │──POST /api/pagos/generar──▶│                │                  │                    │                │            │
     │              │              │──generarBoleta──▶│                  │                    │                │            │
     │              │              │                │──findByDocenteAndPeriodo──▶│                    │                │            │
     │              │              │                │                  │──SELECT──────────────▶│                │            │
     │              │              │                │                  │◀──Asistencias────────│                │            │
     │              │              │                │──calcularTotales──│                    │                │            │
     │              │              │                │──calcularSubtotal──│                    │                │            │
     │              │              │                │──calcularDescuentos──│                    │                │            │
     │              │              │                │──calcularTotalNeto──│                    │                │            │
     │              │              │                │──save──────────────▶│                    │                │            │
     │              │              │                │                  │                    │──INSERT──────────▶│            │
     │              │              │                │                  │                    │◀──Boleta──────────│            │
     │              │              │                │──generarPdf───────▶│                │            │
     │              │              │                │                  │                    │                │──Create PDF─▶│
     │              │              │                │                  │                    │                │◀──PDF File───│
     │              │              │                │◀──BoletaResponse───│                    │                │            │
     │              │              │◀──Response─────│                  │                    │                │            │
     │◀──Boleta Generada──│              │                │                  │                    │                │            │
```

### 6.3 Vista Física

La vista física describe la distribución de componentes en hardware y la infraestructura de red.

```
                    VISTA FÍSICA - DESPLIEGUE

┌─────────────────────────────────────────────────────────────────┐
│                    SERVIDOR WEB (Frontend)                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Proceso: Node.js (Next.js)                              │  │
│  │  Puerto: 3000                                            │  │
│  │  Componentes:                                            │  │
│  │    • Páginas React                                        │  │
│  │    • Componentes UI                                       │  │
│  │    • Servicios API (Axios)                               │  │
│  │    • Gestión de Estado                                   │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP/REST
                            │
┌─────────────────────────────────────────────────────────────────┐
│                    SERVIDOR DE APLICACIÓN (Backend)            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Proceso: JVM (Spring Boot)                              │  │
│  │  Puerto: 8080                                            │  │
│  │  Componentes:                                             │  │
│  │    • Controllers (REST Endpoints)                        │  │
│  │    • Services (Lógica de Negocio)                        │  │
│  │    • Repositories (Acceso a Datos)                       │  │
│  │    • Middleware (JWT, CORS, Validación)                  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            │ JDBC
                            │
┌─────────────────────────────────────────────────────────────────┐
│                    SERVIDOR DE BASE DE DATOS                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Proceso: PostgreSQL                                     │  │
│  │  Puerto: 5432                                            │  │
│  │  Componentes:                                             │  │
│  │    • Motor de Base de Datos                              │  │
│  │    • Tablas y Relaciones                                 │  │
│  │    • Índices                                             │  │
│  │    • Procedimientos Almacenados                          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            │ File System
                            │
┌─────────────────────────────────────────────────────────────────┐
│                    ALMACENAMIENTO DE ARCHIVOS                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Sistema de Archivos Local                              │  │
│  │  Directorios:                                            │  │
│  │    • /uploads/documentos/                                │  │
│  │    • /uploads/tramites/                                 │  │
│  │    • /uploads/boletas/                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

**Especificaciones de Hardware (Recomendadas):**

- **Servidor Web (Frontend)**:
  - CPU: 2 cores
  - RAM: 4 GB
  - Almacenamiento: 20 GB SSD

- **Servidor de Aplicación (Backend)**:
  - CPU: 4 cores
  - RAM: 8 GB
  - Almacenamiento: 50 GB SSD

- **Servidor de Base de Datos**:
  - CPU: 4 cores
  - RAM: 16 GB
  - Almacenamiento: 100 GB SSD (con backups)

---

## 7. INTERFASES

### 7.1 Diagrama de Interfases

```
                    DIAGRAMA DE INTERFASES

┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Interfaz: HTTP Client (Axios)                          │  │
│  │  Protocolo: HTTP/HTTPS                                  │  │
│  │  Formato: JSON                                          │  │
│  │  Autenticación: Bearer Token (JWT)                      │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            │ REST API
                            │
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Spring Boot)                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Interfaz: REST Controller                               │  │
│  │  Protocolo: HTTP/HTTPS                                  │  │
│  │  Formato: JSON (Request/Response)                       │  │
│  │  Autenticación: JWT Filter                               │  │
│  │                                                          │  │
│  │  Endpoints:                                              │  │
│  │    • POST   /api/auth/login                             │  │
│  │    • GET    /api/horarios                              │  │
│  │    • POST   /api/horarios                               │  │
│  │    • POST   /api/asistencias/marcar-entrada             │  │
│  │    • POST   /api/pagos/generar                         │  │
│  │    • POST   /api/documentos                            │  │
│  │    • GET    /api/tramites                              │  │
│  │    • ...                                                │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            │ JPA/Hibernate
                            │
┌─────────────────────────────────────────────────────────────────┐
│                    BASE DE DATOS (PostgreSQL)                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Interfaz: JDBC                                           │  │
│  │  Protocolo: PostgreSQL Native Protocol                    │  │
│  │  Formato: SQL                                            │  │
│  │  Conexión: Connection Pool (HikariCP)                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 Estructura de Datos de las Interfases

#### 7.2.1 Interfaz de Autenticación

**Request: POST /api/auth/login**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response: 200 OK**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "idUsuario": 1,
      "email": "ana.torres@pontificia.edu",
      "nombres": "Ana",
      "apellidoPaterno": "Torres",
      "apellidoMaterno": "Garcia",
      "roles": ["Docente"]
    }
  }
}
```

#### 7.2.2 Interfaz de Horarios

**Request: POST /api/horarios**
```json
{
  "docenteId": 1,
  "cursoId": 5,
  "periodoId": 2,
  "aulaId": 3,
  "diaSemana": "Lunes",
  "horaInicio": "08:00",
  "horaFin": "10:00"
}
```

**Response: 200 OK**
```json
{
  "success": true,
  "message": "Horario creado exitosamente",
  "data": {
    "idHorario": 10,
    "docenteNombre": "Ana Torres Garcia",
    "cursoNombre": "Programación I",
    "periodoNombre": "2025-1",
    "aulaNombre": "Aula 101",
    "diaSemana": "Lunes",
    "horaInicio": "08:00",
    "horaFin": "10:00",
    "estado": "Activo"
  }
}
```

#### 7.2.3 Interfaz de Asistencias

**Request: POST /api/asistencias/marcar-entrada**
```json
{
  "horarioId": 10,
  "fecha": "2025-12-01"
}
```

**Response: 200 OK**
```json
{
  "success": true,
  "message": "Entrada marcada exitosamente",
  "data": {
    "idAsistencia": 25,
    "cursoNombre": "Programación I",
    "fecha": "2025-12-01",
    "horaEntrada": "08:05",
    "minutosTardanza": 5,
    "estado": "Tardanza"
  }
}
```

#### 7.2.4 Interfaz de Pagos

**Request: POST /api/pagos/generar**
```json
{
  "docenteId": 1,
  "periodoId": 2,
  "mes": 12,
  "anio": 2025
}
```

**Response: 200 OK**
```json
{
  "success": true,
  "message": "Boleta generada exitosamente",
  "data": {
    "idBoleta": 15,
    "docenteNombre": "Ana Torres Garcia",
    "periodoNombre": "2025-1",
    "mes": 12,
    "anio": 2025,
    "totalClases": 20,
    "totalAsistencias": 18,
    "totalTardanzas": 3,
    "totalFaltas": 2,
    "horasTrabajadas": 36.0,
    "subtotalBruto": 1800.00,
    "descuentos": 54.00,
    "totalNeto": 1746.00,
    "estado": "Generada"
  }
}
```

#### 7.2.5 Interfaz de Documentos

**Request: POST /api/documentos**
```json
{
  "titulo": "Circular Informativa",
  "descripcion": "Información sobre nuevo período académico",
  "tipo": "Circular",
  "requiereFirma": true,
  "destinatarios": [1, 2, 3]
}
```

**Response: 200 OK**
```json
{
  "success": true,
  "message": "Documento creado y enviado exitosamente",
  "data": {
    "idDocumento": 8,
    "titulo": "Circular Informativa",
    "fechaEnvio": "2025-12-01T10:30:00",
    "totalDestinatarios": 3,
    "archivo": "documento_8.pdf"
  }
}
```

#### 7.2.6 Estructura de Respuesta Estándar (ApiResponse)

**Formato General:**
```json
{
  "success": boolean,
  "message": "string",
  "data": object | array | null,
  "errors": [
    {
      "field": "string",
      "message": "string"
    }
  ]
}
```

**Ejemplo de Error:**
```json
{
  "success": false,
  "message": "Error de validación",
  "data": null,
  "errors": [
    {
      "field": "email",
      "message": "El email es requerido"
    }
  ]
}
```

---

## 8. FUNDAMENTOS DE ARQUITECTURA

### 8.1 Estilo Arquitectónico

El sistema implementa una **Arquitectura de 3 Capas (3-Tier Architecture)** con separación clara de responsabilidades:

#### 8.1.1 Descripción del Estilo

**Arquitectura de 3 Capas:**
- **Capa de Presentación (Frontend)**: Responsable de la interfaz de usuario y la interacción con el usuario.
- **Capa de Lógica de Negocio (Backend)**: Contiene la lógica de negocio, validaciones y orquestación de operaciones.
- **Capa de Persistencia (Base de Datos)**: Almacena y recupera datos de manera estructurada.

**Ventajas:**
- **Separación de Responsabilidades**: Cada capa tiene una responsabilidad específica y bien definida.
- **Mantenibilidad**: Cambios en una capa no afectan directamente a las otras.
- **Escalabilidad**: Cada capa puede escalarse independientemente.
- **Reutilización**: La lógica de negocio puede ser reutilizada por diferentes interfaces.
- **Testabilidad**: Cada capa puede ser probada de forma independiente.

**Desventajas y Mitigaciones:**
- **Latencia**: La comunicación entre capas puede introducir latencia. **Mitigación**: Uso de conexiones persistentes y cache.
- **Complejidad**: Mayor complejidad inicial. **Mitigación**: Uso de frameworks que simplifican el desarrollo.

#### 8.1.2 Variantes del Estilo

El sistema también incorpora elementos de:
- **Arquitectura REST**: Comunicación mediante APIs RESTful.
- **Arquitectura Orientada a Servicios (SOA)**: Servicios independientes y reutilizables.
- **Arquitectura por Capas con Middleware**: Middleware para autenticación, validación y manejo de errores.

### 8.2 Frameworks

#### 8.2.1 Framework Frontend: Next.js 14

**Justificación:**
- **React Server Components**: Renderizado del lado del servidor para mejor rendimiento.
- **File-based Routing**: Sistema de rutas basado en archivos, simplificando la estructura.
- **API Routes**: Posibilidad de crear endpoints API dentro del mismo proyecto.
- **Optimización Automática**: Optimización automática de imágenes, código y assets.
- **TypeScript Support**: Soporte nativo para TypeScript.

**Versión Utilizada:** Next.js 14.2.33

#### 8.2.2 Framework Backend: Spring Boot 3.2.0

**Justificación:**
- **Convención sobre Configuración**: Reduce la configuración necesaria.
- **Spring Ecosystem**: Amplio ecosistema de proyectos Spring (Security, Data JPA, etc.).
- **Dependency Injection**: Facilita la gestión de dependencias y testing.
- **Auto-configuración**: Configuración automática basada en dependencias.
- **Producción Ready**: Características listas para producción (actuators, métricas).

**Módulos Spring Utilizados:**
- **Spring Web**: Para desarrollo de APIs REST.
- **Spring Security**: Para autenticación y autorización.
- **Spring Data JPA**: Para acceso a datos con JPA/Hibernate.
- **Spring Validation**: Para validación de datos.

#### 8.2.3 Framework de Base de Datos: Hibernate (JPA)

**Justificación:**
- **ORM (Object-Relational Mapping)**: Mapeo automático de objetos Java a tablas de base de datos.
- **JPQL (Java Persistence Query Language)**: Lenguaje de consultas orientado a objetos.
- **Lazy Loading**: Carga diferida de relaciones para optimizar consultas.
- **Caching**: Sistema de cache de primer y segundo nivel.
- **Transacciones**: Gestión automática de transacciones.

**Versión Utilizada:** Hibernate 6.4.0 (incluido en Spring Data JPA)

### 8.3 Patrones de Diseño

El sistema implementa varios patrones de diseño para mejorar la calidad del código y facilitar el mantenimiento:

#### 8.3.1 Patrón Repository

**Descripción:** Abstrae la lógica de acceso a datos, proporcionando una interfaz más orientada a objetos para acceder a la base de datos.

**Implementación:**
```java
public interface HorarioRepository extends JpaRepository<Horario, Integer> {
    List<Horario> findByDocenteId(Integer docenteId);
    List<Horario> findByCursoId(Integer cursoId);
    boolean existsByDocenteIdAndDiaSemanaAndHoraInicio(
        Integer docenteId, String diaSemana, LocalTime horaInicio);
}
```

**Beneficios:**
- Separación entre lógica de negocio y acceso a datos.
- Facilita el testing mediante mocks.
- Centraliza la lógica de consultas.

#### 8.3.2 Patrón Service Layer

**Descripción:** Encapsula la lógica de negocio en una capa de servicios, separándola de los controladores y repositorios.

**Implementación:**
```java
@Service
public class AsistenciaService {
    @Autowired
    private AsistenciaRepository asistenciaRepository;
    
    @Transactional
    public AsistenciaResponse marcarEntrada(Integer docenteId, 
                                           MarcarEntradaRequest request) {
        // Lógica de negocio
        // Validaciones
        // Cálculos
        // Persistencia
    }
}
```

**Beneficios:**
- Reutilización de lógica de negocio.
- Facilita la transaccionalidad.
- Centraliza reglas de negocio.

#### 8.3.3 Patrón DTO (Data Transfer Object)

**Descripción:** Objetos que transportan datos entre capas, evitando exponer entidades de dominio directamente.

**Implementación:**
```java
public class HorarioResponse {
    private Integer idHorario;
    private String docenteNombre;
    private String cursoNombre;
    private String diaSemana;
    private LocalTime horaInicio;
    private LocalTime horaFin;
    // Getters y Setters
}
```

**Beneficios:**
- Control sobre datos expuestos.
- Evita problemas de serialización circular.
- Facilita versionado de APIs.

#### 8.3.4 Patrón Singleton

**Descripción:** Asegura que una clase tenga una única instancia y proporciona un punto de acceso global a ella.

**Implementación:**
```java
@Component
public class JwtUtil {
    @Value("${jwt.secret}")
    private String secret;
    
    // Métodos para generar y validar tokens
}
```

**Beneficios:**
- Gestión centralizada de configuración.
- Reutilización de instancias.

#### 8.3.5 Patrón Factory

**Descripción:** Proporciona una interfaz para crear objetos sin especificar su clase exacta.

**Implementación:**
```java
@Service
public class PdfService {
    public byte[] generarBoleta(Boleta boleta) {
        PdfWriter writer = new PdfWriter(outputStream);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);
        // Construcción del PDF
        return outputStream.toByteArray();
    }
}
```

**Beneficios:**
- Encapsula la lógica de creación de objetos complejos.
- Facilita cambios en la implementación.

#### 8.3.6 Patrón Strategy

**Descripción:** Define una familia de algoritmos, los encapsula y los hace intercambiables.

**Implementación:**
```java
public interface CalculoDescuento {
    BigDecimal calcular(BigDecimal monto, int minutosTardanza);
}

@Component
public class CalculoDescuentoTardanza implements CalculoDescuento {
    public BigDecimal calcular(BigDecimal monto, int minutosTardanza) {
        if (minutosTardanza > 5) {
            return monto.multiply(new BigDecimal("0.10"));
        }
        return BigDecimal.ZERO;
    }
}
```

**Beneficios:**
- Facilita la extensión de algoritmos.
- Permite cambiar algoritmos en tiempo de ejecución.

#### 8.3.7 Patrón Observer (Notificaciones)

**Descripción:** Define una dependencia uno-a-muchos entre objetos, de manera que cuando un objeto cambia de estado, todos sus dependientes son notificados.

**Implementación:**
```java
@Service
public class NotificacionService {
    public void notificarATodosRRHH(String titulo, String mensaje) {
        List<Usuario> usuariosRRHH = usuarioRepository.findByRol("RRHH");
        for (Usuario usuario : usuariosRRHH) {
            Notificacion notificacion = new Notificacion();
            notificacion.setUsuario(usuario);
            notificacion.setTitulo(titulo);
            notificacion.setMensaje(mensaje);
            notificacionRepository.save(notificacion);
        }
    }
}
```

**Beneficios:**
- Desacoplamiento entre sujeto y observadores.
- Facilita la adición de nuevos observadores.

---

## 9. ANEXOS

### 9.1 Modelo de Datos

#### 9.1.1 Modelo Entidad-Relación (E-R)

```
                    MODELO ENTIDAD-RELACIÓN

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   USUARIO    │         │     ROL      │         │ USUARIO_ROL  │
├──────────────┤         ├──────────────┤         ├──────────────┤
│ id_usuario   │◄──┐    │ id_rol       │◄──┐    │ id           │
│ email        │   │    │ nombre_rol   │   │    │ usuario_id   │
│ password      │   │    │ descripcion  │   │    │ rol_id       │
│ nombres       │   │    └──────────────┘   │    │ fecha_asig   │
│ apellido_pat  │   │                       │    └──────────────┘
│ apellido_mat  │   │                       │
│ dni           │   │                       │
│ estado        │   │                       │
└──────────────┘   │                       │
       │           │                       │
       │ 1         └───────────────────────┘
       │
       │ *
       │
┌──────▼──────────┐
│    DOCENTE      │
├─────────────────┤
│ id_docente      │
│ usuario_id (FK) │
│ codigo_docente  │
│ tarifa_hora     │
│ tipo_contrato   │
│ estado          │
└──────┬──────────┘
       │
       │ 1
       │
       │ *
       │
┌──────▼──────────┐         ┌──────────────┐
│    HORARIO     │         │    CURSO     │
├─────────────────┤         ├──────────────┤
│ id_horario      │         │ id_curso     │
│ docente_id (FK) │────────▶│ nombre_curso │
│ curso_id (FK)   │         │ codigo_curso │
│ periodo_id (FK) │         └──────────────┘
│ aula_id (FK)    │
│ dia_semana     │         ┌──────────────┐
│ hora_inicio    │         │   PERIODO    │
│ hora_fin       │         ├──────────────┤
│ estado         │         │ id_periodo   │
└──────┬─────────┘         │ nombre       │
       │                   │ fecha_inicio │
       │ 1                 │ fecha_fin    │
       │                   └──────────────┘
       │ *
       │
┌──────▼──────────┐
│   ASISTENCIA   │
├─────────────────┤
│ id_asistencia   │
│ docente_id (FK) │
│ horario_id (FK) │
│ fecha           │
│ hora_entrada    │
│ hora_salida     │
│ minutos_tardanza│
│ estado          │
│ horas_trabajadas│
│ monto_pagar     │
│ descuento       │
└─────────────────┘

┌──────────────┐         ┌──────────────┐
│    BOLETA    │         │  DOCUMENTO   │
├──────────────┤         ├──────────────┤
│ id_boleta    │         │ id_documento │
│ docente_id   │         │ remitente_id │
│ periodo_id   │         │ titulo       │
│ mes           │         │ descripcion  │
│ anio          │         │ archivo      │
│ subtotal      │         │ tipo         │
│ descuentos    │         │ requiere_firma│
│ total_neto    │         │ fecha_envio  │
│ estado        │         └──────┬───────┘
│ fecha_generacion│             │
│ fecha_firma   │               │ 1
│ observaciones │               │
└──────────────┘               │ *
                                │
                        ┌───────▼──────────┐
                        │ DOCUMENTO_DEST   │
                        ├──────────────────┤
                        │ id               │
                        │ documento_id (FK) │
                        │ docente_id (FK)  │
                        │ estado           │
                        │ fecha_visto      │
                        │ fecha_firma      │
                        │ hash_firma       │
                        │ observaciones    │
                        └──────────────────┘

┌──────────────┐         ┌──────────────┐
│   TRAMITE    │         │ NOTIFICACION │
├──────────────┤         ├──────────────┤
│ id_tramite   │         │ id_notificacion│
│ docente_id   │         │ usuario_id   │
│ tipo         │         │ titulo       │
│ titulo       │         │ mensaje      │
│ descripcion  │         │ tipo         │
│ archivo_adj  │         │ leida        │
│ estado       │         │ fecha_envio  │
│ fecha_solicitud│       │ fecha_lectura│
│ fecha_respuesta│       └──────────────┘
│ respuesta    │
└──────────────┘

┌──────────────┐
│  AUDITORIA   │
├──────────────┤
│ id_auditoria │
│ usuario_id   │
│ modulo       │
│ accion       │
│ descripcion  │
│ fecha        │
│ ip_address   │
└──────────────┘
```

#### 9.1.2 Diccionario de Datos

**Tabla: usuarios**

| Campo | Tipo | Longitud | Restricciones | Descripción |
|-------|------|----------|---------------|-------------|
| id_usuario | SERIAL | - | PK, NOT NULL | Identificador único del usuario |
| dni | VARCHAR | 8 | UNIQUE, NOT NULL | Documento Nacional de Identidad |
| nombres | VARCHAR | 100 | NOT NULL | Nombres del usuario |
| apellido_paterno | VARCHAR | 100 | NOT NULL | Apellido paterno |
| apellido_materno | VARCHAR | 100 | NULL | Apellido materno |
| email | VARCHAR | 255 | UNIQUE, NOT NULL | Correo electrónico |
| telefono | VARCHAR | 20 | NULL | Número de teléfono |
| direccion | TEXT | - | NULL | Dirección de residencia |
| password | VARCHAR | 255 | NOT NULL | Contraseña encriptada (BCrypt) |
| estado | VARCHAR | 20 | DEFAULT 'Activo' | Estado del usuario (Activo, Inactivo, Bloqueado) |
| fecha_registro | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de registro |
| ultimo_login | TIMESTAMP | - | NULL | Último inicio de sesión |
| created_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de actualización |

**Tabla: docentes**

| Campo | Tipo | Longitud | Restricciones | Descripción |
|-------|------|----------|---------------|-------------|
| id_docente | SERIAL | - | PK, NOT NULL | Identificador único del docente |
| usuario_id | INTEGER | - | FK, UNIQUE, NOT NULL | Referencia a usuarios |
| codigo_docente | VARCHAR | 20 | UNIQUE, NOT NULL | Código único del docente |
| tipo_contrato | VARCHAR | 30 | NOT NULL | Tipo de contrato (Tiempo Completo, Tiempo Parcial) |
| tarifa_hora | DECIMAL | 10,2 | NOT NULL | Tarifa por hora de trabajo |
| cuenta_bancaria | VARCHAR | 50 | NULL | Número de cuenta bancaria |
| banco | VARCHAR | 100 | NULL | Nombre del banco |
| estado | VARCHAR | 20 | DEFAULT 'Activo' | Estado del docente (Activo, Licencia, Cesado) |
| fecha_ingreso | DATE | - | NULL | Fecha de ingreso a la institución |
| created_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de actualización |

**Tabla: horarios**

| Campo | Tipo | Longitud | Restricciones | Descripción |
|-------|------|----------|---------------|-------------|
| id_horario | SERIAL | - | PK, NOT NULL | Identificador único del horario |
| docente_id | INTEGER | - | FK, NOT NULL | Referencia a docentes |
| curso_id | INTEGER | - | FK, NOT NULL | Referencia a cursos |
| periodo_id | INTEGER | - | FK, NOT NULL | Referencia a periodos |
| aula_id | INTEGER | - | FK, NOT NULL | Referencia a aulas |
| dia_semana | VARCHAR | 20 | NOT NULL | Día de la semana |
| hora_inicio | TIME | - | NOT NULL | Hora de inicio de la clase |
| hora_fin | TIME | - | NOT NULL | Hora de fin de la clase |
| estado | VARCHAR | 20 | DEFAULT 'Activo' | Estado del horario (Activo, Cancelado) |
| created_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de actualización |

**Tabla: asistencias**

| Campo | Tipo | Longitud | Restricciones | Descripción |
|-------|------|----------|---------------|-------------|
| id_asistencia | SERIAL | - | PK, NOT NULL | Identificador único de la asistencia |
| docente_id | INTEGER | - | FK, NOT NULL | Referencia a docentes |
| horario_id | INTEGER | - | FK, NOT NULL | Referencia a horarios |
| fecha | DATE | - | NOT NULL | Fecha de la asistencia |
| hora_entrada | TIME | - | NULL | Hora de entrada |
| hora_salida | TIME | - | NULL | Hora de salida |
| minutos_tardanza | INTEGER | - | DEFAULT 0 | Minutos de tardanza |
| estado | VARCHAR | 20 | DEFAULT 'Pendiente' | Estado (Presente, Tardanza, Falta) |
| horas_trabajadas | DECIMAL | 5,2 | DEFAULT 0 | Horas trabajadas |
| monto_pagar | DECIMAL | 10,2 | DEFAULT 0 | Monto a pagar por la clase |
| descuento | DECIMAL | 10,2 | DEFAULT 0 | Descuento aplicado |
| created_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de actualización |

**Tabla: boletas**

| Campo | Tipo | Longitud | Restricciones | Descripción |
|-------|------|----------|---------------|-------------|
| id_boleta | SERIAL | - | PK, NOT NULL | Identificador único de la boleta |
| docente_id | INTEGER | - | FK, NOT NULL | Referencia a docentes |
| periodo_id | INTEGER | - | FK, NOT NULL | Referencia a periodos |
| mes | INTEGER | - | NOT NULL | Mes de la boleta (1-12) |
| anio | INTEGER | - | NOT NULL | Año de la boleta |
| subtotal | DECIMAL | 10,2 | DEFAULT 0 | Subtotal bruto |
| descuentos | DECIMAL | 10,2 | DEFAULT 0 | Total de descuentos |
| total_neto | DECIMAL | 10,2 | DEFAULT 0 | Total neto a pagar |
| estado | VARCHAR | 20 | DEFAULT 'Generada' | Estado (Generada, EnviadaRRHH, EnviadaDocente, Firmada) |
| fecha_generacion | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de generación |
| fecha_firma | TIMESTAMP | - | NULL | Fecha de firma digital |
| observaciones | TEXT | - | NULL | Observaciones adicionales |
| created_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | - | DEFAULT CURRENT_TIMESTAMP | Fecha de actualización |

### 9.2 Modelo de Procesos

#### 9.2.1 Diagrama Funcional de Procesos

```
                    DIAGRAMA FUNCIONAL DE PROCESOS

┌─────────────────────────────────────────────────────────────────┐
│                    PROCESO: GESTIÓN DE ASISTENCIAS              │
│                                                                 │
│  1. Docente accede al sistema                                  │
│     │                                                           │
│  2. Sistema valida autenticación                               │
│     │                                                           │
│  3. Sistema muestra "Mi Clase de Hoy"                         │
│     │                                                           │
│  4. Docente marca ENTRADA                                      │
│     │                                                           │
│  5. Sistema registra hora_entrada                               │
│     │                                                           │
│  6. Sistema calcula tardanza (si aplica)                      │
│     │                                                           │
│  7. Sistema actualiza estado de asistencia                     │
│     │                                                           │
│  8. Docente marca SALIDA                                       │
│     │                                                           │
│  9. Sistema registra hora_salida                              │
│     │                                                           │
│  10. Sistema calcula horas_trabajadas                          │
│     │                                                           │
│  11. Sistema calcula monto_pagar                                │
│     │                                                           │
│  12. Sistema aplica descuentos (si hay tardanza)              │
│     │                                                           │
│  13. Sistema actualiza registro de asistencia                  │
│     │                                                           │
│  14. Sistema notifica al docente                               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    PROCESO: GENERACIÓN DE BOLETAS               │
│                                                                 │
│  1. Contabilidad accede a "Gestión de Pagos"                   │
│     │                                                           │
│  2. Sistema muestra asistencias del período                    │
│     │                                                           │
│  3. Contabilidad selecciona docente, mes, año                   │
│     │                                                           │
│  4. Sistema calcula automáticamente:                            │
│     │  • Total de clases programadas                            │
│     │  • Total de asistencias                                  │
│     │  • Total de tardanzas                                    │
│     │  • Total de faltas                                       │
│     │  • Horas trabajadas                                      │
│     │  • Subtotal bruto                                        │
│     │  • Descuentos                                           │
│     │  • Total neto                                           │
│     │                                                           │
│  5. Sistema genera boleta                                      │
│     │                                                           │
│  6. Contabilidad puede editar montos                           │
│     │                                                           │
│  7. Contabilidad envía a RRHH                                  │
│     │                                                           │
│  8. Sistema notifica a RRHH                                    │
│     │                                                           │
│  9. RRHH revisa y envía a Docente                               │
│     │                                                           │
│  10. Sistema notifica al docente                                │
│     │                                                           │
│  11. Docente firma digitalmente                                 │
│     │                                                           │
│  12. Sistema marca boleta como firmada                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    PROCESO: GESTIÓN DOCUMENTAL                 │
│                                                                 │
│  1. RRHH accede a "Gestión de Documentos"                       │
│     │                                                           │
│  2. RRHH sube archivo PDF                                       │
│     │                                                           │
│  3. RRHH completa información del documento                    │
│     │                                                           │
│  4. RRHH selecciona docentes destinatarios                      │
│     │                                                           │
│  5. RRHH indica si requiere firma digital                       │
│     │                                                           │
│  6. Sistema crea documento y destinatarios                     │
│     │                                                           │
│  7. Sistema notifica a docentes                                 │
│     │                                                           │
│  8. Docente descarga documento (marca como visto)               │
│     │                                                           │
│  9. Si requiere firma:                                          │
│     │  • Docente ingresa contraseña                            │
│     │  • Sistema valida contraseña                             │
│     │  • Sistema genera hash SHA-256                            │
│     │  • Sistema marca como firmado                            │
│     │                                                           │
│  10. Docente puede dejar observaciones                          │
│     │                                                           │
│  11. Sistema notifica a RRHH sobre observaciones                │
└─────────────────────────────────────────────────────────────────┘
```

#### 9.2.2 Casos de Uso de Negocio

**CU-01: Marcar Asistencia**
- **Actor Principal**: Docente
- **Precondiciones**: Docente autenticado, tiene horario asignado para el día
- **Flujo Principal**:
  1. Docente accede al dashboard
  2. Sistema muestra "Mi Clase de Hoy"
  3. Docente marca entrada
  4. Sistema registra hora de entrada y calcula tardanza
  5. Docente marca salida
  6. Sistema registra hora de salida y calcula horas trabajadas y monto
- **Postcondiciones**: Asistencia registrada en el sistema

**CU-02: Generar Boleta de Pago**
- **Actor Principal**: Contabilidad
- **Precondiciones**: Contabilidad autenticada, existen asistencias del período
- **Flujo Principal**:
  1. Contabilidad accede a "Gestión de Pagos"
  2. Contabilidad selecciona docente, período, mes y año
  3. Sistema calcula automáticamente todos los montos
  4. Sistema genera boleta
  5. Contabilidad puede editar montos si es necesario
  6. Contabilidad envía boleta a RRHH
- **Postcondiciones**: Boleta generada y enviada a RRHH

**CU-03: Enviar Documento a Docentes**
- **Actor Principal**: RRHH
- **Precondiciones**: RRHH autenticado
- **Flujo Principal**:
  1. RRHH accede a "Gestión de Documentos"
  2. RRHH sube archivo PDF
  3. RRHH completa información y selecciona destinatarios
  4. RRHH indica si requiere firma
  5. Sistema crea documento y notifica a docentes
- **Postcondiciones**: Documento creado y notificaciones enviadas

#### 9.2.3 Casos de Uso de Sistema

**CU-S-01: Autenticación de Usuario**
- **Actor**: Cualquier usuario
- **Flujo**:
  1. Usuario ingresa email y contraseña
  2. Sistema valida credenciales
  3. Sistema genera token JWT
  4. Sistema retorna token y datos del usuario
- **Excepciones**: Credenciales inválidas → Error de autenticación

**CU-S-02: Validar Token JWT**
- **Actor**: Sistema (Middleware)
- **Flujo**:
  1. Cliente envía petición con token en header
  2. Middleware extrae token
  3. Middleware valida firma y expiración
  4. Middleware extrae información del usuario
  5. Middleware permite acceso a recurso
- **Excepciones**: Token inválido o expirado → Error 401 Unauthorized

**CU-S-03: Calcular Tardanza**
- **Actor**: Sistema (AsistenciaService)
- **Flujo**:
  1. Sistema recibe hora de entrada y hora programada
  2. Sistema calcula diferencia en minutos
  3. Si diferencia > 5 minutos → Tardanza
  4. Sistema registra minutos de tardanza
- **Excepciones**: Ninguna

**CU-S-04: Generar PDF de Boleta**
- **Actor**: Sistema (PdfService)
- **Flujo**:
  1. Sistema recibe datos de boleta
  2. Sistema crea documento PDF con iText
  3. Sistema agrega información de la boleta
  4. Sistema genera archivo PDF
  5. Sistema retorna bytes del PDF
- **Excepciones**: Error al generar PDF → Excepción

---

## CONCLUSIÓN

Este documento presenta la arquitectura completa del **Sistema de Gestión Documental y Pagos para Docentes**, desarrollado para la Escuela Superior La Pontificia. La arquitectura implementada sigue una estructura de 3 capas con separación clara de responsabilidades, utilizando tecnologías modernas y patrones de diseño establecidos.

La solución propuesta permite:
- **Automatización** de procesos administrativos
- **Trazabilidad** completa de operaciones
- **Seguridad** mediante autenticación JWT y encriptación
- **Escalabilidad** mediante arquitectura distribuida
- **Mantenibilidad** mediante código modular y bien estructurado

El sistema está diseñado para crecer y adaptarse a las necesidades futuras de la institución, manteniendo la calidad y el rendimiento en todo momento.

---

**FIN DEL DOCUMENTO**

*Documento generado: Diciembre 2025*  
*Versión: 1.0*  
*Equipo de Desarrollo: FRAY LUIS LAGOS CARHUAS, XIOMILU TORRES MALLQUI, CLEYDI ERIQUEZ QUISPE*

