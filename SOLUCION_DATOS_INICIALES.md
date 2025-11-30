# 🔧 Solución: Datos Iniciales para Crear Horarios

## Problema
Los dropdowns en el formulario "Crear Nuevo Horario" estaban vacíos porque:
1. Los datos iniciales no se estaban insertando correctamente
2. Había inconsistencias entre los nombres de columnas en el SQL y las entidades JPA

## Correcciones Aplicadas

### 1. ✅ Script SQL Corregido (`data.sql`)

**Periodos:**
- Corregido: `nombre_periodo` → `nombre` (según entidad `Periodo`)

**Carreras:**
- Corregido: `codigo_carrera` → `codigo` (según entidad `Carrera`)
- Eliminados campos que no existen: `descripcion`, `estado`

**Cursos:**
- Corregido: referencia a `c.codigo_carrera` → `c.codigo`
- Eliminado campo que no existe: `estado`

**Aulas:**
- Eliminados campos que no existen: `codigo_aula`, `tipo`, `estado`
- Solo se insertan: `nombre_aula`, `capacidad`

**Docentes:**
- Corregido: `numero_cuenta` → `cuenta_bancaria`
- Corregido: `'Tiempo Completo'` → `'TiempoCompleto'` (según enum)

### 2. ✅ Frontend Corregido (`horarios/page.tsx`)

- Mapeo correcto de propiedades para Periodos
- Manejo correcto de nombres de docentes
- Logs agregados para depuración

## Datos que se Insertan Automáticamente

### Períodos:
- 2024-I (01/03/2024 - 31/07/2024)
- 2024-II (01/08/2024 - 31/12/2024)

### Carreras:
- ING001 - Ingeniería de Sistemas
- ADM001 - Administración

### Cursos:
- SIS101 - Programación I (4 créditos)
- SIS102 - Base de Datos (4 créditos)

### Aulas:
- Aula 101 (40 estudiantes)
- Aula 102 (35 estudiantes)
- Laboratorio de Computación (30 estudiantes)

### Docentes:
- DOC001 - Ana Torres García (ana.torres@pontificia.edu)

## Cómo Verificar

1. **Reinicia el backend** para que se ejecuten los scripts SQL:
   ```bash
   cd backend
   mvn spring-boot:run
   ```

2. **Verifica en la consola del backend** que no haya errores al insertar datos

3. **Abre el formulario de horarios**:
   - Ve a `/horarios`
   - Click en "+ Crear Horario"
   - Los dropdowns deberían estar poblados con los datos

4. **Si aún están vacíos**, verifica:
   - Abre la consola del navegador (F12)
   - Revisa los logs que muestran cuántos elementos se cargaron
   - Verifica que el backend esté respondiendo en `/api/catalogos/*`

## Próximos Pasos

Si necesitas más datos de prueba, puedes:
1. Agregarlos directamente en `data.sql`
2. O crearlos desde la interfaz una vez que funcione el formulario








