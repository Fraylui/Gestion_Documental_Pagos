# 📖 Guía de Instalación y Configuración

## Prerrequisitos

- Java 17 o superior
- Maven 3.8+
- Node.js 18+
- PostgreSQL 14+
- Git

## Paso 1: Clonar/Preparar el Proyecto

El proyecto ya está en tu directorio local:
```
C:\Users\Fray Luis\Desktop\ELPProyecto
```

## Paso 2: Configurar Base de Datos

### 2.1. Crear Base de Datos

Abre PostgreSQL y ejecuta:

```sql
CREATE DATABASE escuela_pontificia;
```

### 2.2. Ejecutar Scripts SQL

Desde la línea de comandos:

```bash
# Windows (PowerShell)
psql -U postgres -d escuela_pontificia -f database\schema.sql
psql -U postgres -d escuela_pontificia -f database\data.sql
```

O desde psql:

```sql
\c escuela_pontificia
\i database/schema.sql
\i database/data.sql
```

### 2.3. Verificar Datos

```sql
SELECT * FROM usuarios;
SELECT * FROM roles;
SELECT * FROM usuarios_roles;
```

Deberías ver 5 usuarios y 5 roles.

## Paso 3: Configurar Backend

### 3.1. Verificar Configuración

Edita `backend/src/main/resources/application.properties` si es necesario:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/escuela_pontificia
spring.datasource.username=postgres
spring.datasource.password=root
```

### 3.2. Compilar y Ejecutar

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

El backend estará disponible en: `http://localhost:8080`

### 3.3. Verificar Backend

Abre tu navegador en: `http://localhost:8080/api/auth/verify`

Deberías ver una respuesta JSON.

## Paso 4: Configurar Frontend

### 4.1. Instalar Dependencias

```bash
cd frontend
npm install
```

### 4.2. Configurar Variables de Entorno (Opcional)

Crea `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### 4.3. Ejecutar Frontend

```bash
npm run dev
```

El frontend estará disponible en: `http://localhost:3000`

## Paso 5: Probar el Sistema

### 5.1. Acceder al Login

Abre: `http://localhost:3000/login`

### 5.2. Usar Credenciales de Prueba

**Docente:**
- Email: `ana.torres@pontificia.edu`
- Contraseña: `123456`

**Área Académica:**
- Email: `carlos.vega@pontificia.edu`
- Contraseña: `123456`

**RRHH:**
- Email: `luisa.mendez@pontificia.edu`
- Contraseña: `123456`

**Contabilidad:**
- Email: `jorge.luna@pontificia.edu`
- Contraseña: `123456`

**Administrador:**
- Email: `sofia.ramos@pontificia.edu`
- Contraseña: `123456`

### 5.3. Verificar Login

Después de iniciar sesión, deberías ser redirigido al dashboard correspondiente.

## Solución de Problemas

### Error: No se puede conectar a PostgreSQL

1. Verifica que PostgreSQL esté corriendo
2. Verifica usuario y contraseña en `application.properties`
3. Verifica que la base de datos exista

### Error: Puerto 8080 ya en uso

Cambia el puerto en `application.properties`:
```properties
server.port=8081
```

Y actualiza `frontend/src/services/api.ts`:
```typescript
const API_URL = 'http://localhost:8081/api';
```

### Error: npm install falla

```bash
# Limpiar caché
npm cache clean --force

# Eliminar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Error: Maven no encuentra dependencias

```bash
# Limpiar y reinstalar
mvn clean
mvn install -U
```

## Estructura de Carpetas Final

```
ELPProyecto/
├── backend/
│   ├── src/main/java/com/pontificia/elp/
│   │   ├── controllers/     ✅ AuthController
│   │   ├── services/         ✅ AuthService
│   │   ├── repositories/     ✅ 6 repositorios
│   │   ├── entities/         ✅ 15 entidades
│   │   ├── dto/              ✅ 3 DTOs
│   │   ├── middleware/       ✅ JwtAuthenticationFilter
│   │   ├── config/           ✅ SecurityConfig, WebConfig
│   │   └── utils/            ✅ JwtUtil
│   └── pom.xml
│
├── frontend/
│   ├── src/app/
│   │   ├── login/            ✅ Página de login
│   │   └── dashboard/        ✅ Dashboard docente
│   └── package.json
│
└── database/
    ├── schema.sql            ✅ Esquema completo
    └── data.sql              ✅ Datos iniciales
```

## Comandos Útiles

### Backend
```bash
# Compilar
mvn clean install

# Ejecutar
mvn spring-boot:run

# Ver logs
# Los logs aparecen en la consola
```

### Frontend
```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Build producción
npm run build

# Ejecutar producción
npm start
```

## Próximos Pasos

1. ✅ Base de datos configurada
2. ✅ Backend funcionando
3. ✅ Frontend funcionando
4. ✅ Login implementado
5. ⏭️ Continuar con otros módulos

---

**Última actualización:** 2024-11-30








