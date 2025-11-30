package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.LoginRequest;
import com.pontificia.elp.dto.LoginResponse;
import com.pontificia.elp.services.AuthService;
import com.pontificia.elp.services.AuditoriaService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private AuditoriaService auditoriaService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {
        try {
            LoginResponse response = authService.login(request);
            
            // Registrar en auditoría
            try {
                String ip = auditoriaService.obtenerIpCliente(httpRequest);
                auditoriaService.registrarAccion(
                    response.getUsuarioId(),
                    "Login",
                    "Autenticación",
                    "Usuario inició sesión: " + request.getEmail(),
                    ip
                );
            } catch (Exception e) {
                System.err.println("Error al registrar auditoría: " + e.getMessage());
            }
            
            return ResponseEntity.ok(ApiResponse.success("Login exitoso", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al procesar la solicitud"));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>> logout() {
        // En un sistema con tokens JWT, el logout se maneja en el frontend
        // eliminando el token. Aquí solo confirmamos.
        return ResponseEntity.ok(ApiResponse.success("Logout exitoso", null));
    }

    @GetMapping("/verify")
    public ResponseEntity<ApiResponse<String>> verify() {
        return ResponseEntity.ok(ApiResponse.success("Token válido", null));
    }
}
