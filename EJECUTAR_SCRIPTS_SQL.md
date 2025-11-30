# 📝 Cómo Ejecutar los Scripts SQL

## Opción 1: Desde psql (Línea de Comandos) - RECOMENDADO

### Paso 1: Abrir psql
Abre PowerShell o CMD y ejecuta:
```bash
psql -U postgres
```
(Te pedirá la contraseña de PostgreSQL)

### Paso 2: Crear la base de datos
```sql
CREATE DATABASE escuela_pontificia;
```

### Paso 3: Conectarse a la base de datos
```sql
\c escuela_pontificia
```

### Paso 4: Ejecutar los scripts
Desde psql, ejecuta:
```sql
\i C:/Users/Fray Luis/Desktop/ELPProyecto/database/schema.sql
\i C:/Users/Fray Luis/Desktop/ELPProyecto/database/data.sql
```

**O si estás en el directorio del proyecto:**
```bash
# Primero sal de psql
\q

# Luego ejecuta desde PowerShell (en el directorio del proyecto):
psql -U postgres -d escuela_pontificia -f database/schema.sql
psql -U postgres -d escuela_pontificia -f database/data.sql
```

---

## Opción 2: Desde pgAdmin (Interfaz Gráfica)

### Paso 1: Abrir pgAdmin
1. Abre pgAdmin 4
2. Conéctate al servidor PostgreSQL

### Paso 2: Crear la base de datos
1. Click derecho en "Databases" → "Create" → "Database"
2. Nombre: `escuela_pontificia`
3. Click en "Save"

### Paso 3: Ejecutar los scripts
1. Click derecho en la base de datos `escuela_pontificia`
2. Selecciona "Query Tool"
3. Abre el archivo `schema.sql` (File → Open)
4. Ejecuta el script (F5 o botón "Execute")
5. Repite con `data.sql`

---

## Opción 3: Desde PowerShell (Todo en uno)

Ejecuta estos comandos desde PowerShell en el directorio del proyecto:

```powershell
# Crear base de datos
psql -U postgres -c "CREATE DATABASE escuela_pontificia;"

# Ejecutar schema
psql -U postgres -d escuela_pontificia -f database/schema.sql

# Ejecutar data
psql -U postgres -d escuela_pontificia -f database/data.sql
```

---

## Opción 4: Script Automático (Windows)

Crea un archivo `setup-database.bat` en la raíz del proyecto:

```batch
@echo off
echo Creando base de datos...
psql -U postgres -c "DROP DATABASE IF EXISTS escuela_pontificia;"
psql -U postgres -c "CREATE DATABASE escuela_pontificia;"

echo Ejecutando schema.sql...
psql -U postgres -d escuela_pontificia -f database\schema.sql

echo Ejecutando data.sql...
psql -U postgres -d escuela_pontificia -f database\data.sql

echo Base de datos configurada correctamente!
pause
```

Luego ejecuta: `setup-database.bat`

---

## Verificar que funcionó

Después de ejecutar los scripts, verifica:

```sql
-- Conectarse a la base de datos
\c escuela_pontificia

-- Ver las tablas creadas
\dt

-- Ver usuarios creados
SELECT email, nombre_completo FROM usuarios LIMIT 5;
```

---

## Solución de Problemas

### Error: "psql no se reconoce como comando"
- Asegúrate de que PostgreSQL esté instalado
- Agrega PostgreSQL al PATH:
  - `C:\Program Files\PostgreSQL\14\bin` (o tu versión)

### Error: "password authentication failed"
- Verifica que la contraseña de PostgreSQL sea correcta
- O usa: `psql -U postgres -W` (te pedirá la contraseña)

### Error: "database already exists"
- Elimina la base de datos primero:
  ```sql
  DROP DATABASE escuela_pontificia;
  ```

---

## Credenciales por Defecto

Según `application.properties`:
- **Usuario:** `postgres`
- **Contraseña:** `root`
- **Base de datos:** `escuela_pontificia`
- **Puerto:** `5432`

Si tu configuración es diferente, actualiza `backend/src/main/resources/application.properties`








