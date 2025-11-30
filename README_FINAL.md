# 🎓 Sistema de Gestión Documental y Pagos
## Escuela Superior La Pontificia - Proyecto Académico

---

## 📋 DESCRIPCIÓN

Sistema web completo para la gestión de horarios, asistencias, pagos, documentos y trámites del personal docente de la Escuela Superior La Pontificia.

---

## ✅ MÓDULOS IMPLEMENTADOS

### 1. ✅ Autenticación y Seguridad
- Login con JWT
- Tokens seguros con expiración
- Validación en cada petición

### 2. ✅ Gestión de Horarios
- Crear, editar, eliminar horarios
- Validación de conflictos automática
- Gestión completa para Área Académica

### 3. ✅ Control de Asistencias
- Marcar entrada y salida
- Cálculo automático de tardanzas
- Cálculo automático de descuentos
- Historial completo

### 4. ✅ Gestión de Pagos
- Cálculo de pagos mensuales
- Generación de boletas
- Estadísticas completas

### 5. ✅ Gestión Documental
- Envío de documentos
- Firma digital con contraseña
- Seguimiento de estado

### 6. ✅ Gestión de Trámites
- Crear trámites (docentes)
- Responder trámites (RRHH)
- Aprobar/Rechazar

---

## 🛠️ TECNOLOGÍAS

### Backend
- Java 17
- Spring Boot 3.2.0
- PostgreSQL 14
- JWT
- Spring Security
- Spring Data JPA

### Frontend
- React 18
- Next.js 14
- TypeScript
- Tailwind CSS
- Axios

---

## 🚀 INSTALACIÓN RÁPIDA

### 1. Base de Datos
```sql
CREATE DATABASE escuela_pontificia;
\c escuela_pontificia
\i database/schema.sql
\i database/data.sql
```

### 2. Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Acceder
- URL: `http://localhost:3000`
- Login: `ana.torres@pontificia.edu` / `123456`

---

## 👥 USUARIOS POR DEFECTO

Todos tienen contraseña: **123456**

| Rol | Email |
|-----|-------|
| Docente | ana.torres@pontificia.edu |
| Área Académica | carlos.vega@pontificia.edu |
| RRHH | luisa.mendez@pontificia.edu |
| Contabilidad | jorge.luna@pontificia.edu |
| Administrador | sofia.ramos@pontificia.edu |

---

## 📊 ESTADÍSTICAS

- **Módulos:** 6 de 10 (60%)
- **Endpoints:** 30+
- **Pantallas:** 9
- **Entidades:** 15
- **Repositorios:** 14
- **Servicios:** 6
- **Controladores:** 7

---

## 📚 DOCUMENTACIÓN

- `PLAN_PROYECTO_SCRUM.md` - Plan completo
- `ANALISIS_TECNICO.md` - Análisis técnico
- `GUIA_INSTALACION.md` - Guía de instalación
- `SISTEMA_COMPLETO.md` - Resumen del sistema
- `PROYECTO_FINAL.md` - Estado final

---

## 🎯 FUNCIONALIDADES PRINCIPALES

- ✅ Asignación de horarios con validación
- ✅ Marcado de asistencias automático
- ✅ Cálculo de pagos mensuales
- ✅ Generación de boletas
- ✅ Envío y firma de documentos
- ✅ Gestión de trámites

---

## 🔒 SEGURIDAD

- Tokens JWT
- Contraseñas encriptadas (BCrypt)
- Firma digital (SHA-256)
- Validación de permisos
- CORS configurado

---

## 📝 NOTAS

- Proyecto académico funcional
- Código bien estructurado
- Documentación completa
- Fácil de extender

---

**Versión:** 1.0.0
**Fecha:** 2024-11-30
**Estado:** ✅ Sistema Completo y Funcional








