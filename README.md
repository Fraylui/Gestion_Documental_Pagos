# 📚 Sistema de Gestión Documental y Pagos
## Escuela Superior La Pontificia

Sistema web para la gestión de horarios, asistencias, pagos, documentos y trámites del personal docente.

---

## 🛠️ Tecnologías

### Backend
- Java 17
- Spring Boot 3.2.0
- PostgreSQL 14
- JWT (JSON Web Tokens)
- Spring Security
- Spring Data JPA

### Frontend
- React 18
- Next.js 14
- TypeScript
- Tailwind CSS
- Axios

---

## 📁 Estructura del Proyecto

```
ELPProyecto/
├── backend/                 # Aplicación Spring Boot
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/
│   │   │   │       └── pontificia/
│   │   │   │           └── elp/
│   │   │   │               ├── controllers/
│   │   │   │               ├── services/
│   │   │   │               ├── repositories/
│   │   │   │               ├── entities/
│   │   │   │               ├── dto/
│   │   │   │               ├── middleware/
│   │   │   │               ├── config/
│   │   │   │               └── utils/
│   │   │   └── resources/
│   │   │       ├── application.properties
│   │   │       └── db/
│   │   │           └── migration/
│   │   └── test/
│   ├── pom.xml
│   └── README.md
│
├── frontend/                # Aplicación Next.js
│   ├── src/
│   │   ├── app/            # App Router (Next.js 14)
│   │   ├── components/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── public/
│   ├── package.json
│   └── README.md
│
├── database/                # Scripts SQL
│   ├── schema.sql
│   ├── data.sql
│   └── migrations/
│
├── docs/                    # Documentación
│   ├── PLAN_PROYECTO_SCRUM.md
│   ├── API.md
│   └── DEPLOY.md
│
└── README.md
```

---

## 🚀 Inicio Rápido

### Prerrequisitos
- Java 17+
- Node.js 18+
- PostgreSQL 14+
- Maven 3.8+

### Configuración de Base de Datos

1. Crear base de datos:
```sql
CREATE DATABASE escuela_pontificia;
```

2. Configurar usuario:
- Usuario: postgres
- Contraseña: root

3. Ejecutar scripts:
```bash
cd database
psql -U postgres -d escuela_pontificia -f schema.sql
psql -U postgres -d escuela_pontificia -f data.sql
```

### Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

El backend estará disponible en: `http://localhost:8080`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend estará disponible en: `http://localhost:3000`

---

## 👥 Usuarios por Defecto

Todos los usuarios tienen la contraseña: **123456**

| Rol | Email |
|-----|-------|
| Docente | ana.torres@pontificia.edu |
| Área Académica | carlos.vega@pontificia.edu |
| Recursos Humanos | luisa.mendez@pontificia.edu |
| Contabilidad y Finanzas | jorge.luna@pontificia.edu |
| Administración General | sofia.ramos@pontificia.edu |

---

## 📖 Documentación

- [Plan del Proyecto (Scrum)](./docs/PLAN_PROYECTO_SCRUM.md)
- [API Documentation](./docs/API.md) (Próximamente)
- [Guía de Despliegue](./docs/DEPLOY.md) (Próximamente)

---

## 🔒 Seguridad

- Autenticación con JWT
- Contraseñas encriptadas con BCrypt
- Middleware de autorización por roles
- Validación de datos en backend y frontend
- CORS configurado
- Rate limiting

---

## 📝 Licencia

Proyecto Académico - Escuela Superior La Pontificia

---

## 👨‍💻 Equipo de Desarrollo

Proyecto desarrollado como parte del trabajo académico.








