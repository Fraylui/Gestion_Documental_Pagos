package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.AsistenciaResponse;
import com.pontificia.elp.dto.MarcarEntradaRequest;
import com.pontificia.elp.dto.MarcarSalidaRequest;
import com.pontificia.elp.services.AsistenciaService;
import com.pontificia.elp.utils.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/asistencias")
@CrossOrigin(origins = "*")
public class AsistenciaController {

    @Autowired
    private AsistenciaService asistenciaService;

    @Autowired
    private JwtUtil jwtUtil;

    // Obtener ID del docente desde el token
    private Integer obtenerDocenteId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Token no encontrado");
        }
        String token = authHeader.substring(7);
        return jwtUtil.extractUsuarioId(token);
    }

    @PostMapping("/marcar-entrada")
    public ResponseEntity<ApiResponse<AsistenciaResponse>> marcarEntrada(
            @Valid @RequestBody MarcarEntradaRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer docenteId = obtenerDocenteId(httpRequest);
            AsistenciaResponse response = asistenciaService.marcarEntrada(docenteId, request);
            return ResponseEntity.ok(ApiResponse.success("Entrada marcada exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al marcar entrada"));
        }
    }

    @PostMapping("/marcar-salida")
    public ResponseEntity<ApiResponse<AsistenciaResponse>> marcarSalida(
            @Valid @RequestBody MarcarSalidaRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer docenteId = obtenerDocenteId(httpRequest);
            AsistenciaResponse response = asistenciaService.marcarSalida(docenteId, request);
            return ResponseEntity.ok(ApiResponse.success("Salida marcada exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al marcar salida"));
        }
    }

    @GetMapping("/mis-asistencias")
    public ResponseEntity<ApiResponse<List<AsistenciaResponse>>> obtenerMisAsistencias(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin,
            HttpServletRequest httpRequest) {
        try {
            Integer docenteId = obtenerDocenteId(httpRequest);
            List<AsistenciaResponse> asistencias;
            
            if (fechaInicio != null && fechaFin != null) {
                asistencias = asistenciaService.obtenerAsistenciasPorDocenteYFecha(
                    docenteId, fechaInicio, fechaFin);
            } else {
                asistencias = asistenciaService.obtenerAsistenciasPorDocente(docenteId);
            }
            
            return ResponseEntity.ok(ApiResponse.success(asistencias));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener asistencias"));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AsistenciaResponse>>> obtenerTodasLasAsistencias(
            @RequestParam(required = false) Integer docenteId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin) {
        try {
            List<AsistenciaResponse> asistencias;
            
            if (docenteId != null) {
                if (fechaInicio != null && fechaFin != null) {
                    asistencias = asistenciaService.obtenerAsistenciasPorDocenteYFecha(
                        docenteId, fechaInicio, fechaFin);
                } else {
                    asistencias = asistenciaService.obtenerAsistenciasPorDocente(docenteId);
                }
            } else {
                asistencias = asistenciaService.obtenerTodasLasAsistencias();
            }
            
            return ResponseEntity.ok(ApiResponse.success(asistencias));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener asistencias"));
        }
    }
}

