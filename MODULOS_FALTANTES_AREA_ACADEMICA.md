# 📋 Módulos Faltantes - Área Académica

## ✅ Módulos Implementados

1. **✅ Gestión de Horarios**
   - Crear horarios
   - Ver lista de horarios
   - Modificar horarios
   - Eliminar horarios
   - Validación de conflictos básica

2. **✅ Ver Docentes**
   - Lista completa de docentes
   - Información básica (nombre, email, tipo contrato, tarifa)

3. **✅ Ver Cursos**
   - Lista de cursos
   - Filtro por carrera

4. **✅ Dashboard Básico**
   - Resumen del período
   - Estadísticas básicas

---

## ❌ Módulos Faltantes

### 1. **Gestión de Aulas** 🔴 CRÍTICO
**Estado:** Solo lectura (GET), falta CRUD completo

**Falta:**
- ❌ Página `/aulas` para ver lista de aulas
- ❌ Crear nueva aula
- ❌ Editar aula existente
- ❌ Eliminar aula
- ❌ Ver detalles de aula (capacidad, horarios asignados)

**Backend:** Solo tiene `GET /api/catalogos/aulas`
**Frontend:** No existe página

---

### 2. **Gestión de Períodos Académicos** 🔴 CRÍTICO
**Estado:** Solo lectura (GET), falta CRUD completo

**Falta:**
- ❌ Página `/periodos` para gestionar períodos
- ❌ Crear nuevo período
- ❌ Editar período existente
- ❌ Activar/Desactivar período
- ❌ Ver períodos activos vs finalizados

**Backend:** Solo tiene `GET /api/catalogos/periodos`
**Frontend:** No existe página

---

### 3. **Gestión de Carreras** 🟡 IMPORTANTE
**Estado:** Solo lectura (GET), falta CRUD completo

**Falta:**
- ❌ Página `/carreras` para gestionar carreras
- ❌ Crear nueva carrera
- ❌ Editar carrera existente
- ❌ Ver cursos de cada carrera

**Backend:** Solo tiene `GET /api/catalogos/carreras`
**Frontend:** No existe página

---

### 4. **Gestión de Cursos (CRUD Completo)** 🟡 IMPORTANTE
**Estado:** Solo lectura, falta crear/editar/eliminar

**Falta:**
- ❌ Crear nuevo curso
- ❌ Editar curso existente
- ❌ Eliminar curso
- ❌ Asignar curso a carrera

**Backend:** Solo tiene `GET /api/catalogos/cursos`
**Frontend:** Solo tiene vista de lista

---

### 5. **Detalle de Conflictos de Horarios** 🟡 IMPORTANTE
**Estado:** Solo muestra contador (0), falta detalle

**Falta:**
- ❌ Página `/horarios/conflictos` para ver conflictos
- ❌ Lista de conflictos detectados
- ❌ Información del conflicto (docente, aula, hora)
- ❌ Opción para resolver conflictos

**Backend:** Validación existe pero no hay endpoint para listar conflictos
**Frontend:** Solo muestra número, no detalle

---

### 6. **Reportes de Horarios** 🟢 OPCIONAL
**Estado:** No implementado

**Falta:**
- ❌ Reporte de horarios por período
- ❌ Reporte de horarios por docente
- ❌ Reporte de horarios por curso
- ❌ Exportar reportes (PDF/Excel)
- ❌ Estadísticas avanzadas

**Backend:** No existe
**Frontend:** No existe

---

### 7. **Alertas y Notificaciones Específicas** 🟢 OPCIONAL
**Estado:** No implementado

**Falta:**
- ❌ Alertas de docentes sin horario asignado
- ❌ Alertas de conflictos de horarios
- ❌ Alertas de horarios próximos a vencer
- ❌ Notificaciones cuando se crea/modifica horario

**Backend:** Parcial (notificaciones genéricas existen)
**Frontend:** No hay alertas específicas en dashboard

---

### 8. **Filtros Avanzados en Horarios** 🟢 OPCIONAL
**Estado:** Básico implementado

**Falta:**
- ❌ Filtro por período en página de horarios
- ❌ Filtro por docente
- ❌ Filtro por curso
- ❌ Filtro por aula
- ❌ Filtro por día de la semana
- ❌ Filtro por estado (activo/cancelado)
- ❌ Búsqueda por texto

**Backend:** Parcial (algunos filtros existen)
**Frontend:** No hay filtros en la interfaz

---

### 9. **Gestión de Docentes (CRUD Completo)** 🟢 OPCIONAL
**Estado:** Solo lectura

**Falta:**
- ❌ Crear nuevo docente
- ❌ Editar información de docente
- ❌ Ver historial de horarios de un docente
- ❌ Ver estadísticas de un docente

**Backend:** Solo tiene `GET /api/catalogos/docentes`
**Frontend:** Solo tiene vista de lista

---

## 📊 Resumen de Prioridades

### 🔴 CRÍTICO (Necesario para funcionamiento básico)
1. Gestión de Aulas (CRUD)
2. Gestión de Períodos (CRUD)

### 🟡 IMPORTANTE (Mejora significativa)
3. Gestión de Carreras (CRUD)
4. Gestión de Cursos (CRUD completo)
5. Detalle de Conflictos de Horarios

### 🟢 OPCIONAL (Mejoras adicionales)
6. Reportes de Horarios
7. Alertas y Notificaciones Específicas
8. Filtros Avanzados
9. Gestión Completa de Docentes

---

## 🎯 Recomendación de Implementación

**Fase 1 (Crítico):**
1. Página de Aulas con CRUD
2. Página de Períodos con CRUD

**Fase 2 (Importante):**
3. Página de Carreras con CRUD
4. CRUD completo de Cursos
5. Página de Conflictos de Horarios

**Fase 3 (Opcional):**
6. Reportes y exportación
7. Alertas avanzadas
8. Filtros mejorados

---

## 📝 Notas

- El backend tiene endpoints básicos de lectura (`GET`) para todos los catálogos
- Falta implementar endpoints de escritura (`POST`, `PUT`, `DELETE`) para catálogos
- El frontend solo tiene páginas de lectura para docentes y cursos
- Los conflictos se validan pero no se muestran en detalle








