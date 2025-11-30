package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.ResponderTramiteRequest;
import com.pontificia.elp.dto.TramiteRequest;
import com.pontificia.elp.dto.TramiteResponse;
import com.pontificia.elp.entities.Tramite;
import com.pontificia.elp.services.TramiteService;
import com.pontificia.elp.utils.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@RestController
@RequestMapping("/api/tramites")
@CrossOrigin(origins = "*")
public class TramiteController {

    @Autowired
    private TramiteService tramiteService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private com.pontificia.elp.repositories.DocenteRepository docenteRepository;

    private Integer obtenerDocenteId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Token no encontrado");
        }
        String token = authHeader.substring(7);
        Integer usuarioId = jwtUtil.extractUsuarioId(token);
        
        return docenteRepository.findByUsuarioId(usuarioId)
            .map(d -> d.getIdDocente())
            .orElseThrow(() -> new RuntimeException("Docente no encontrado para este usuario"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TramiteResponse>> crearTramite(
            @Valid @RequestBody TramiteRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer docenteId = obtenerDocenteId(httpRequest);
            TramiteResponse response = tramiteService.crearTramite(docenteId, request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Trámite creado exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al crear el trámite"));
        }
    }

    @GetMapping("/mis-tramites")
    public ResponseEntity<ApiResponse<List<TramiteResponse>>> obtenerMisTramites(
            HttpServletRequest request) {
        try {
            Integer docenteId = obtenerDocenteId(request);
            List<TramiteResponse> tramites = tramiteService.obtenerTramitesPorDocente(docenteId);
            return ResponseEntity.ok(ApiResponse.success(tramites));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener trámites"));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TramiteResponse>>> obtenerTramites(
            @RequestParam(required = false) String estado) {
        try {
            List<TramiteResponse> tramites;
            
            if (estado != null) {
                try {
                    Tramite.EstadoTramite estadoEnum = Tramite.EstadoTramite.valueOf(estado);
                    tramites = tramiteService.obtenerTramitesPorEstado(estadoEnum);
                } catch (IllegalArgumentException e) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(ApiResponse.error("Estado inválido"));
                }
            } else {
                tramites = tramiteService.obtenerTodosLosTramites();
            }
            
            return ResponseEntity.ok(ApiResponse.success(tramites));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener trámites"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TramiteResponse>> obtenerTramitePorId(@PathVariable Integer id) {
        try {
            TramiteResponse tramite = tramiteService.obtenerTramitePorId(id);
            return ResponseEntity.ok(ApiResponse.success(tramite));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener el trámite"));
        }
    }

    @PostMapping("/{id}/responder")
    public ResponseEntity<ApiResponse<TramiteResponse>> responderTramite(
            @PathVariable Integer id,
            @Valid @RequestBody ResponderTramiteRequest request) {
        try {
            TramiteResponse response = tramiteService.responderTramite(id, request);
            return ResponseEntity.ok(ApiResponse.success("Trámite respondido exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al responder el trámite"));
        }
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity<ApiResponse<TramiteResponse>> cambiarEstadoTramite(
            @PathVariable Integer id,
            @RequestParam String estado) {
        try {
            Tramite.EstadoTramite nuevoEstado = Tramite.EstadoTramite.valueOf(estado);
            TramiteResponse response = tramiteService.cambiarEstadoTramite(id, nuevoEstado);
            return ResponseEntity.ok(ApiResponse.success("Estado actualizado exitosamente", response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Estado inválido"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al actualizar el estado"));
        }
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<String>> subirArchivo(
            @RequestParam("file") MultipartFile file,
            HttpServletRequest httpRequest) {
        try {
            // Validar que el archivo no esté vacío
            if (file.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("El archivo está vacío"));
            }

            // Validar que sea PDF
            String contentType = file.getContentType();
            if (contentType == null || !contentType.equals("application/pdf")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Solo se permiten archivos PDF"));
            }

            // Crear directorio de uploads si no existe
            String uploadDir = "uploads/tramites";
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generar nombre único para el archivo
            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null && originalFilename.contains(".")
                    ? originalFilename.substring(originalFilename.lastIndexOf("."))
                    : ".pdf";
            String uniqueFilename = UUID.randomUUID().toString() + extension;
            Path filePath = uploadPath.resolve(uniqueFilename);

            // Guardar el archivo
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Retornar la ruta relativa
            String fileUrl = "/uploads/tramites/" + uniqueFilename;
            return ResponseEntity.ok(ApiResponse.success("Archivo subido exitosamente", fileUrl));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al subir el archivo: " + e.getMessage()));
        }
    }
}





