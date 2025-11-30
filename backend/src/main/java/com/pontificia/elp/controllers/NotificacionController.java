package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.NotificacionResponse;
import com.pontificia.elp.services.NotificacionService;
import com.pontificia.elp.utils.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notificaciones")
@CrossOrigin(origins = "*")
public class NotificacionController {

    @Autowired
    private NotificacionService notificacionService;

    @Autowired
    private JwtUtil jwtUtil;

    private Integer obtenerUsuarioId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Token no encontrado");
        }
        String token = authHeader.substring(7);
        return jwtUtil.extractUsuarioId(token);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificacionResponse>>> obtenerMisNotificaciones(
            @RequestParam(required = false) Boolean soloNoLeidas,
            HttpServletRequest request) {
        try {
            Integer usuarioId = obtenerUsuarioId(request);
            List<NotificacionResponse> notificaciones;
            
            if (soloNoLeidas != null && soloNoLeidas) {
                notificaciones = notificacionService.obtenerNotificacionesNoLeidas(usuarioId);
            } else {
                notificaciones = notificacionService.obtenerNotificacionesPorUsuario(usuarioId);
            }
            
            return ResponseEntity.ok(ApiResponse.success(notificaciones));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener notificaciones"));
        }
    }

    @GetMapping("/contar-no-leidas")
    public ResponseEntity<ApiResponse<Long>> contarNoLeidas(HttpServletRequest request) {
        try {
            Integer usuarioId = obtenerUsuarioId(request);
            Long count = notificacionService.contarNotificacionesNoLeidas(usuarioId);
            return ResponseEntity.ok(ApiResponse.success(count));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al contar notificaciones"));
        }
    }

    @PostMapping("/{id}/marcar-leida")
    public ResponseEntity<ApiResponse<NotificacionResponse>> marcarComoLeida(
            @PathVariable Integer id,
            HttpServletRequest request) {
        try {
            Integer usuarioId = obtenerUsuarioId(request);
            NotificacionResponse response = notificacionService.marcarComoLeida(id, usuarioId);
            return ResponseEntity.ok(ApiResponse.success("Notificación marcada como leída", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al marcar notificación"));
        }
    }

    @PostMapping("/marcar-todas-leidas")
    public ResponseEntity<ApiResponse<String>> marcarTodasComoLeidas(HttpServletRequest request) {
        try {
            Integer usuarioId = obtenerUsuarioId(request);
            notificacionService.marcarTodasComoLeidas(usuarioId);
            return ResponseEntity.ok(ApiResponse.success("Todas las notificaciones marcadas como leídas", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al marcar notificaciones"));
        }
    }
}








