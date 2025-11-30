# 🗄️ Configuración Automática de Base de Datos

## ✅ Configuración Actual

El backend está configurado para **crear automáticamente las tablas** al ejecutarse.

### ¿Cómo funciona?

1. **Hibernate crea las tablas automáticamente**
   - Configuración: `spring.jpa.hibernate.ddl-auto=update`
   - Crea las tablas si no existen
   - Actualiza el esquema si hay cambios en las entidades

2. **Datos iniciales se cargan automáticamente**
   - Script: `backend/src/main/resources/data.sql`
   - Se ejecuta al iniciar el backend
   - Solo inserta datos si no existen (evita duplicados)

## 🚀 Pasos para Ejecutar

### 1. Crear la Base de Datos (Solo una vez)

**Opción A: Desde pgAdmin**
1. Abre pgAdmin
2. Click derecho en "Databases" → "Create" → "Database"
3. Nombre: `escuela_pontificia`
4. Click "Save"

**Opción B: Desde psql**
```sql
CREATE DATABASE escuela_pontificia;
```

### 2. Configurar Credenciales (Si es necesario)

Edita `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=postgres
spring.datasource.password=TU_CONTRASEÑA
```

### 3. Ejecutar el Backend

```bash
cd backend
mvn spring-boot:run
```

**¡Eso es todo!** El backend:
- ✅ Se conectará a la base de datos
- ✅ Creará todas las tablas automáticamente
- ✅ Insertará los datos iniciales (usuarios, roles, etc.)

## 📋 Datos Iniciales Creados

### Usuarios por Defecto

| Email | Contraseña | Rol |
|-------|------------|-----|
| `ana.torres@pontificia.edu` | `123456` | Docente |
| `carlos.vega@pontificia.edu` | `123456` | Área Académica |
| `maria.gonzalez@pontificia.edu` | `123456` | Recursos Humanos |
| `luis.ramirez@pontificia.edu` | `123456` | Contabilidad y Finanzas |
| `admin@pontificia.edu` | `123456` | Administración General |

### Otros Datos
- ✅ 5 Roles del sistema
- ✅ 2 Períodos académicos (2024-I, 2024-II)
- ✅ 2 Carreras (Ingeniería de Sistemas, Administración)
- ✅ 2 Cursos (Programación I, Base de Datos)
- ✅ 3 Aulas (A101, A102, LAB001)
- ✅ 1 Docente (Ana Torres)

## ⚠️ Notas Importantes

1. **No necesitas ejecutar scripts SQL manualmente** - Todo es automático
2. **Los datos se insertan solo si no existen** - Puedes reiniciar el backend sin problemas
3. **Si cambias las entidades JPA**, Hibernate actualizará el esquema automáticamente
4. **Para producción**, cambia `ddl-auto` a `validate` para mayor seguridad

## 🔧 Modos de ddl-auto

- `update`: Crea/actualiza tablas automáticamente (recomendado para desarrollo)
- `create`: Crea tablas cada vez (elimina datos)
- `create-drop`: Crea al inicio, elimina al finalizar
- `validate`: Solo valida que las tablas existan (recomendado para producción)
- `none`: No hace nada

## 🐛 Solución de Problemas

### Error: "Database does not exist"
- Crea la base de datos primero (ver paso 1)

### Error: "Connection refused"
- Verifica que PostgreSQL esté ejecutándose
- Verifica el puerto (5432 por defecto)

### Error: "Password authentication failed"
- Verifica las credenciales en `application.properties`

### Las tablas no se crean
- Verifica que `ddl-auto=update` esté configurado
- Revisa los logs del backend para ver errores








