package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.AuditoriaResponse;
import com.pontificia.elp.services.AuditoriaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/auditoria")
@CrossOrigin(origins = "*")
public class AuditoriaController {

    @Autowired
    private AuditoriaService auditoriaService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AuditoriaResponse>>> obtenerAuditoria(
            @RequestParam(required = false) Integer usuarioId,
            @RequestParam(required = false) String modulo,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fechaInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fechaFin) {
        try {
            List<AuditoriaResponse> auditorias;
            
            if (usuarioId != null) {
                auditorias = auditoriaService.obtenerAuditoriaPorUsuario(usuarioId);
            } else if (modulo != null) {
                auditorias = auditoriaService.obtenerAuditoriaPorModulo(modulo);
            } else if (fechaInicio != null && fechaFin != null) {
                auditorias = auditoriaService.obtenerAuditoriaPorRango(fechaInicio, fechaFin);
            } else {
                auditorias = auditoriaService.obtenerTodasLasAuditorias();
            }
            
            return ResponseEntity.ok(ApiResponse.success(auditorias));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("Error al obtener auditoría"));
        }
    }
}








