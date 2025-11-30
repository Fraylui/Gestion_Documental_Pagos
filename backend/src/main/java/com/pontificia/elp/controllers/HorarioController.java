package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.ConflictoHorarioResponse;
import com.pontificia.elp.dto.HorarioRequest;
import com.pontificia.elp.dto.HorarioResponse;
import com.pontificia.elp.services.HorarioService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/horarios")
public class HorarioController {

    @Autowired
    private HorarioService horarioService;

    @PostMapping
    public ResponseEntity<ApiResponse<HorarioResponse>> crearHorario(
            @Valid @RequestBody HorarioRequest request) {
        try {
            HorarioResponse response = horarioService.crearHorario(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Horario creado exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al crear el horario"));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<HorarioResponse>>> obtenerTodosLosHorarios(
            @RequestParam(required = false) Integer docenteId,
            @RequestParam(required = false) Integer periodoId) {
        try {
            List<HorarioResponse> horarios;
            
            if (docenteId != null && periodoId != null) {
                horarios = horarioService.obtenerHorariosPorDocente(docenteId)
                    .stream()
                    .filter(h -> h.getPeriodoId().equals(periodoId))
                    .toList();
            } else if (docenteId != null) {
                horarios = horarioService.obtenerHorariosPorDocente(docenteId);
            } else if (periodoId != null) {
                horarios = horarioService.obtenerHorariosPorPeriodo(periodoId);
            } else {
                horarios = horarioService.obtenerTodosLosHorarios();
            }
            
            return ResponseEntity.ok(ApiResponse.success(horarios));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener los horarios"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<HorarioResponse>> obtenerHorarioPorId(@PathVariable Integer id) {
        try {
            HorarioResponse response = horarioService.obtenerHorarioPorId(id);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener el horario"));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<HorarioResponse>> actualizarHorario(
            @PathVariable Integer id,
            @Valid @RequestBody HorarioRequest request) {
        try {
            HorarioResponse response = horarioService.actualizarHorario(id, request);
            return ResponseEntity.ok(ApiResponse.success("Horario actualizado exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al actualizar el horario"));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> eliminarHorario(@PathVariable Integer id) {
        try {
            horarioService.eliminarHorario(id);
            return ResponseEntity.ok(ApiResponse.success("Horario eliminado exitosamente", null));
        } catch (DataIntegrityViolationException e) {
            // Capturar errores de integridad referencial de la base de datos (debe ir antes de RuntimeException)
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("No se puede eliminar el horario porque está siendo utilizado por otros registros del sistema (asistencias)."));
        } catch (RuntimeException e) {
            // Capturar errores de validación (horario no encontrado, tiene asistencias, etc.)
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al eliminar el horario: " + e.getMessage()));
        }
    }

    @GetMapping("/conflictos")
    public ResponseEntity<ApiResponse<List<ConflictoHorarioResponse>>> obtenerConflictos() {
        try {
            List<ConflictoHorarioResponse> conflictos = horarioService.detectarConflictos();
            return ResponseEntity.ok(ApiResponse.success(conflictos));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al detectar conflictos: " + e.getMessage()));
        }
    }
}

