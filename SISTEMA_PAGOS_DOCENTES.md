# 💰 Sistema de Pagos a Docentes - Documentación Completa

## 📋 Resumen General

El sistema de pagos calcula automáticamente los pagos mensuales de los docentes basándose en:
- **Horarios asignados** (clases programadas)
- **Asistencias registradas** (entrada y salida)
- **Tarifa por hora** del docente
- **Descuentos por tardanzas**

---

## 🔄 Flujo Completo del Sistema

### 1️⃣ **Configuración Inicial**

#### **Tarifa por Hora del Docente**
Cada docente tiene una **tarifa por hora** configurada en su perfil:
```java
Docente {
  tarifaHora: BigDecimal  // Ejemplo: S/ 50.00 por hora
}
```

#### **Horarios Asignados**
Los docentes tienen horarios asignados que definen:
- Día de la semana (Lunes, Martes, etc.)
- Hora de inicio y fin
- Curso y aula
- Período académico

---

### 2️⃣ **Registro de Asistencias (Cálculo Automático)**

#### **A. Marcado de Entrada**
Cuando el docente marca su entrada:

1. **Verificación de Tardanza:**
   ```java
   horaProgramada = horario.getHoraInicio()  // Ej: 14:00
   horaLimite = horaProgramada + 15 minutos   // Tolerancia: 15 min
   horaActual = hora actual del sistema
   
   Si horaActual > horaLimite:
     minutosTardanza = diferencia en minutos
     estado = "Tardanza"
   Si no:
     estado = "Presente"
   ```

2. **Cálculo Inicial del Monto:**
   ```java
   horasClase = (horaFin - horaInicio) / 60  // Ej: 2 horas
   montoBase = tarifaHora × horasClase       // Ej: S/ 50 × 2 = S/ 100
   
   Si hay tardanza:
     descuento = montoBase × 0.10  // 10% de descuento
     montoPagar = montoBase - descuento
   Si no:
     montoPagar = montoBase
   ```

#### **B. Marcado de Salida**
Cuando el docente marca su salida:

1. **Cálculo de Horas Trabajadas:**
   ```java
   horasTrabajadas = (horaSalida - horaEntrada) / 60
   ```

2. **Ajuste Proporcional (si trabajó menos horas):**
   ```java
   horasProgramadas = (horaFin - horaInicio) / 60
   
   Si horasTrabajadas < horasProgramadas:
     factor = horasTrabajadas / horasProgramadas
     nuevoMonto = montoBase × factor - descuento
   ```

**Ejemplo:**
- Clase programada: 2 horas (14:00 - 16:00)
- Docente trabajó: 1.5 horas (14:00 - 15:30)
- Factor: 1.5 / 2 = 0.75
- Monto ajustado: S/ 100 × 0.75 = S/ 75

---

### 3️⃣ **Generación de Boletas Mensuales**

#### **Proceso de Generación (Área de Contabilidad)**

Cuando Contabilidad genera una boleta para un docente en un mes específico:

1. **Cálculo de Clases Programadas:**
   ```java
   Para cada horario del docente:
     Contar cuántas veces cae ese día de la semana en el mes
     Ejemplo: Lunes 14:00-16:00 en Noviembre 2025 = 4 clases
   
   totalClases = Suma de todas las clases programadas
   ```

2. **Obtención de Asistencias del Mes:**
   ```java
   asistencias = obtenerAsistencias(docenteId, fechaInicio, fechaFin)
   ```

3. **Cálculo de Estadísticas:**
   ```java
   totalAsistencias = contar donde estado = "Presente"
   totalTardanzas = contar donde estado = "Tardanza"
   totalFaltas = totalClases - totalAsistencias - totalTardanzas
   totalHoras = suma de horasTrabajadas de todas las asistencias
   ```

4. **Cálculo de Montos:**
   ```java
   subtotal = suma de montoPagar de todas las asistencias
   descuentos = suma de descuento de todas las asistencias
   totalNeto = subtotal - descuentos
   ```

5. **Creación de la Boleta:**
   ```java
   Boleta {
     docente: Docente
     periodo: Periodo
     mes: "Noviembre"
     anio: 2025
     totalClases: 16
     totalAsistencias: 14
     totalTardanzas: 2
     totalFaltas: 0
     totalHoras: 28.5
     subtotal: S/ 1,400.00
     descuentos: S/ 20.00
     totalNeto: S/ 1,380.00
     estado: "Generada"
   }
   ```

---

### 4️⃣ **Estados de la Boleta**

El sistema maneja los siguientes estados:

1. **Generada** - Boleta creada por Contabilidad
2. **EnviadaRRHH** - Contabilidad envía a RRHH
3. **EnviadaDocente** - RRHH envía al docente
4. **Firmada** - Docente firma digitalmente
5. **Pagada** - Pago procesado
6. **Observada** - Tiene observaciones o modificaciones

---

### 5️⃣ **Modificación de Boletas (Reclamos/Observaciones)**

Si hay discrepancias, Contabilidad puede modificar:

1. **Editar Montos:**
   - Subtotal
   - Descuentos
   - Total Neto

2. **Agregar Observaciones:**
   - Si se agregan observaciones, el estado cambia automáticamente a "Observada"

3. **Ejemplo de Modificación:**
   ```
   Boleta original:
     totalNeto: S/ 1,380.00
   
   Reclamo del docente:
     "Faltan 2 horas del día 15"
   
   Contabilidad modifica:
     totalNeto: S/ 1,480.00
     observaciones: "Ajuste por horas faltantes del día 15"
     estado: "Observada"
   ```

---

### 6️⃣ **Flujo de Aprobación y Envío**

```
┌─────────────────┐
│  CONTABILIDAD   │
│  Genera Boleta  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Estado:        │
│ "Generada"      │
└────────┬────────┘
         │
         │ [Enviar a RRHH]
         ▼
┌─────────────────┐
│ Estado:         │
│ "EnviadaRRHH"   │
└────────┬────────┘
         │
         │ [RRHH revisa y envía]
         ▼
┌─────────────────┐
│ Estado:         │
│ "EnviadaDocente"│
└────────┬────────┘
         │
         │ [Docente firma]
         ▼
┌─────────────────┐
│ Estado:         │
│ "Firmada"       │
└────────┬────────┘
         │
         │ [Procesar pago]
         ▼
┌─────────────────┐
│ Estado:         │
│ "Pagada"        │
└─────────────────┘
```

---

## 📊 Ejemplo Práctico Completo

### **Configuración:**
- **Docente:** Ana Torres García
- **Tarifa por hora:** S/ 50.00
- **Horario:** Lunes y Miércoles, 14:00 - 16:00 (2 horas cada día)
- **Período:** Noviembre 2025

### **Cálculo de Clases Programadas:**
- Noviembre 2025 tiene 4 lunes y 4 miércoles
- Total: **8 clases programadas** (16 horas)

### **Asistencias del Mes:**
| Fecha | Entrada | Salida | Estado | Horas | Monto | Descuento |
|-------|---------|--------|--------|-------|-------|-----------|
| 03/11 | 14:00 | 16:00 | Presente | 2.0 | S/ 100.00 | S/ 0.00 |
| 05/11 | 14:15 | 16:00 | Tardanza | 1.75 | S/ 87.50 | S/ 10.00 |
| 10/11 | 14:00 | 16:00 | Presente | 2.0 | S/ 100.00 | S/ 0.00 |
| 12/11 | 14:00 | 15:30 | Presente | 1.5 | S/ 75.00 | S/ 0.00 |
| 17/11 | 14:00 | 16:00 | Presente | 2.0 | S/ 100.00 | S/ 0.00 |
| 19/11 | 14:00 | 16:00 | Presente | 2.0 | S/ 100.00 | S/ 0.00 |
| 24/11 | 14:00 | 16:00 | Presente | 2.0 | S/ 100.00 | S/ 0.00 |
| 26/11 | 14:00 | 16:00 | Presente | 2.0 | S/ 100.00 | S/ 0.00 |

### **Resumen de la Boleta:**
```
Total Clases Programadas: 8
Total Asistencias: 7
Total Tardanzas: 1
Total Faltas: 0
Total Horas Trabajadas: 15.25 horas

Subtotal: S/ 762.50
Descuentos: S/ 10.00
Total Neto: S/ 752.50
```

---

## 🔧 Configuraciones del Sistema

### **Tolerancia de Tardanza:**
- **15 minutos** de tolerancia antes de considerar tardanza
- Configurable en `AsistenciaService.TOLERANCIA_MINUTOS`

### **Porcentaje de Descuento por Tardanza:**
- **10%** del monto base
- Configurable en `AsistenciaService.PORCENTAJE_DESCUENTO_TARDANZA`

---

## 📱 Interfaz de Usuario

### **Para Docentes:**
- Ver sus boletas en "Mis Boletas"
- Ver detalles de cada boleta
- Firmar boletas digitalmente
- Recibir notificaciones cuando se genera una boleta

### **Para Contabilidad:**
- Generar boletas mensuales
- Ver todas las boletas con filtros
- Editar boletas con observaciones
- Descargar PDF de boletas
- Enviar boletas a RRHH

### **Para RRHH:**
- Recibir boletas de Contabilidad
- Revisar y aprobar boletas
- Enviar boletas a docentes
- Gestionar el flujo de aprobación

---

## ⚙️ Endpoints API

### **Generar Boleta:**
```
POST /api/pagos/generar-boleta
Body: {
  docenteId: 1,
  periodoId: 1,
  mes: "Noviembre",
  anio: 2025
}
```

### **Obtener Boletas:**
```
GET /api/pagos/boletas?docenteId=1&periodoId=1
GET /api/pagos/mis-boletas  (para docentes)
```

### **Actualizar Boleta:**
```
PUT /api/pagos/boletas/{id}
Body: {
  subtotal: 762.50,
  descuentos: 10.00,
  totalNeto: 752.50,
  observaciones: "Ajuste por horas faltantes"
}
```

### **Enviar a RRHH:**
```
POST /api/pagos/boletas/{id}/enviar-rrhh
```

---

## ✅ Ventajas del Sistema

1. **Cálculo Automático:** No requiere cálculos manuales
2. **Trazabilidad:** Registro completo de entradas/salidas
3. **Flexibilidad:** Permite ajustes por reclamos
4. **Transparencia:** Docentes pueden ver sus boletas en tiempo real
5. **Control:** Múltiples estados para seguimiento del proceso
6. **Precisión:** Cálculo exacto basado en horas reales trabajadas

---

## 🎯 Resumen en 3 Pasos

1. **Docente marca entrada/salida** → Sistema calcula automáticamente el pago por clase
2. **Contabilidad genera boleta mensual** → Suma todas las asistencias del mes
3. **Flujo de aprobación** → Contabilidad → RRHH → Docente → Pago

---

*Última actualización: Noviembre 2025*




