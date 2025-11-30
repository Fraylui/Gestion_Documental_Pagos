# Backend - Sistema de Gestión Documental y Pagos

## Tecnologías
- Java 17
- Spring Boot 3.2.0
- PostgreSQL 14
- JWT
- Spring Security
- Spring Data JPA

## Configuración

### Prerrequisitos
- Java 17+
- Maven 3.8+
- PostgreSQL 14+

### Base de Datos
1. Crear base de datos:
```sql
CREATE DATABASE escuela_pontificia;
```

2. Ejecutar scripts:
```bash
psql -U postgres -d escuela_pontificia -f ../database/schema.sql
psql -U postgres -d escuela_pontificia -f ../database/data.sql
```

### Configuración
Editar `src/main/resources/application.properties`:
- Cambiar usuario y contraseña de PostgreSQL si es necesario
- Configurar puerto si es necesario (por defecto 8080)

### Ejecutar
```bash
mvn clean install
mvn spring-boot:run
```

El servidor estará disponible en: `http://localhost:8080`

## Estructura del Proyecto

```
src/main/java/com/pontificia/elp/
├── controllers/     # Controladores REST
├── services/        # Lógica de negocio
├── repositories/    # Repositorios JPA
├── entities/       # Entidades JPA
├── dto/            # Data Transfer Objects
├── middleware/      # Filtros y middleware
├── config/         # Configuraciones
└── utils/          # Utilidades
```

## Endpoints (a implementar)

- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/usuarios` - Listar usuarios
- `GET /api/horarios` - Listar horarios
- `POST /api/asistencias/marcar-entrada` - Marcar entrada
- Y más...
