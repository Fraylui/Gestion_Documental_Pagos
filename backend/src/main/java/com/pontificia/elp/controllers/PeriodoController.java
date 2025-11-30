package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.PeriodoRequest;
import com.pontificia.elp.entities.Boleta;
import com.pontificia.elp.entities.Horario;
import com.pontificia.elp.entities.Periodo;
import com.pontificia.elp.repositories.BoletaRepository;
import com.pontificia.elp.repositories.HorarioRepository;
import com.pontificia.elp.repositories.PeriodoRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/periodos")
public class PeriodoController {

    @Autowired
    private PeriodoRepository periodoRepository;
    
    @Autowired
    private HorarioRepository horarioRepository;
    
    @Autowired
    private BoletaRepository boletaRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<Periodo>> crearPeriodo(@Valid @RequestBody PeriodoRequest request) {
        try {
            // Validar fechas
            if (request.getFechaInicio().isAfter(request.getFechaFin())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("La fecha de inicio debe ser anterior a la fecha de fin"));
            }

            // Verificar si ya existe un período con el mismo nombre
            if (periodoRepository.findByNombre(request.getNombre()).isPresent()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe un período con ese nombre"));
            }

            Periodo periodo = new Periodo();
            periodo.setNombre(request.getNombre());
            periodo.setFechaInicio(request.getFechaInicio());
            periodo.setFechaFin(request.getFechaFin());
            
            if (request.getEstado() != null) {
                try {
                    periodo.setEstado(Periodo.EstadoPeriodo.valueOf(request.getEstado()));
                } catch (IllegalArgumentException e) {
                    periodo.setEstado(Periodo.EstadoPeriodo.Activo);
                }
            } else {
                periodo.setEstado(Periodo.EstadoPeriodo.Activo);
            }
            
            Periodo saved = periodoRepository.save(periodo);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Período creado exitosamente", saved));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al crear el período: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Periodo>>> obtenerPeriodos() {
        try {
            List<Periodo> periodos = periodoRepository.findAll();
            return ResponseEntity.ok(ApiResponse.success(periodos));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener los períodos"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Periodo>> obtenerPeriodoPorId(@PathVariable Integer id) {
        try {
            Optional<Periodo> periodo = periodoRepository.findById(id);
            if (periodo.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success(periodo.get()));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Período no encontrado"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener el período"));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Periodo>> actualizarPeriodo(
            @PathVariable Integer id,
            @Valid @RequestBody PeriodoRequest request) {
        try {
            Optional<Periodo> periodoOpt = periodoRepository.findById(id);
            if (periodoOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Período no encontrado"));
            }

            // Validar fechas
            if (request.getFechaInicio().isAfter(request.getFechaFin())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("La fecha de inicio debe ser anterior a la fecha de fin"));
            }

            Periodo periodo = periodoOpt.get();
            
            // Verificar si el nuevo nombre ya existe en otro período
            Optional<Periodo> periodoConMismoNombre = periodoRepository.findByNombre(request.getNombre());
            if (periodoConMismoNombre.isPresent() && !periodoConMismoNombre.get().getIdPeriodo().equals(id)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe otro período con ese nombre"));
            }

            periodo.setNombre(request.getNombre());
            periodo.setFechaInicio(request.getFechaInicio());
            periodo.setFechaFin(request.getFechaFin());
            
            if (request.getEstado() != null) {
                try {
                    periodo.setEstado(Periodo.EstadoPeriodo.valueOf(request.getEstado()));
                } catch (IllegalArgumentException e) {
                    // Mantener el estado actual si el valor es inválido
                }
            }
            
            Periodo updated = periodoRepository.save(periodo);
            return ResponseEntity.ok(ApiResponse.success("Período actualizado exitosamente", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al actualizar el período: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> eliminarPeriodo(@PathVariable Integer id) {
        try {
            Optional<Periodo> periodoOpt = periodoRepository.findById(id);
            if (periodoOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Período no encontrado"));
            }

            // Verificar si tiene horarios asignados usando consulta directa
            List<Horario> horarios = horarioRepository.findByPeriodoId(id);
            if (!horarios.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("No se puede eliminar el período porque tiene " + horarios.size() + " horario(s) asignado(s). Por favor, elimine primero los horarios asociados."));
            }

            // Verificar si tiene boletas asignadas usando consulta directa
            List<Boleta> boletas = boletaRepository.findByPeriodoId(id);
            if (!boletas.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("No se puede eliminar el período porque tiene " + boletas.size() + " boleta(s) de pago asociada(s). Por favor, elimine primero las boletas asociadas."));
            }

            periodoRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.success("Período eliminado exitosamente", null));
        } catch (DataIntegrityViolationException e) {
            // Capturar errores de integridad referencial de la base de datos
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("No se puede eliminar el período porque está siendo utilizado por otros registros del sistema (horarios o boletas de pago)."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al eliminar el período: " + e.getMessage()));
        }
    }
}







