package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.DocumentoRequest;
import com.pontificia.elp.dto.DocumentoResponse;
import com.pontificia.elp.dto.FirmarDocumentoRequest;
import com.pontificia.elp.dto.ObservacionRequest;
import com.pontificia.elp.services.DocumentoService;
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
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/documentos")
@CrossOrigin(origins = "*")
public class DocumentoController {

    @Autowired
    private DocumentoService documentoService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private com.pontificia.elp.repositories.DocenteRepository docenteRepository;

    private Integer obtenerUsuarioId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Token no encontrado");
        }
        String token = authHeader.substring(7);
        return jwtUtil.extractUsuarioId(token);
    }

    private Integer obtenerDocenteId(HttpServletRequest request) {
        Integer usuarioId = obtenerUsuarioId(request);
        return docenteRepository.findByUsuarioId(usuarioId)
            .map(d -> d.getIdDocente())
            .orElseThrow(() -> new RuntimeException("Docente no encontrado para este usuario"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<DocumentoResponse>> crearDocumento(
            @Valid @RequestBody DocumentoRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer remitenteId = obtenerUsuarioId(httpRequest);
            DocumentoResponse response = documentoService.crearDocumento(remitenteId, request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Documento creado y enviado exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al crear el documento"));
        }
    }

    @GetMapping("/mis-documentos")
    public ResponseEntity<ApiResponse<List<DocumentoResponse>>> obtenerMisDocumentos(
            HttpServletRequest request) {
        try {
            Integer docenteId = obtenerDocenteId(request);
            List<DocumentoResponse> documentos = documentoService.obtenerDocumentosPorDocente(docenteId);
            return ResponseEntity.ok(ApiResponse.success(documentos));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener documentos"));
        }
    }

    @GetMapping("/pendientes-firma")
    public ResponseEntity<ApiResponse<List<DocumentoResponse>>> obtenerPendientesFirma(
            HttpServletRequest request) {
        try {
            Integer docenteId = obtenerDocenteId(request);
            List<DocumentoResponse> documentos = documentoService.obtenerDocumentosPendientesFirma(docenteId);
            return ResponseEntity.ok(ApiResponse.success(documentos));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener documentos pendientes"));
        }
    }

    @PostMapping("/{id}/marcar-visto")
    public ResponseEntity<ApiResponse<DocumentoResponse>> marcarComoVisto(
            @PathVariable Integer id,
            HttpServletRequest request) {
        try {
            Integer docenteId = obtenerDocenteId(request);
            DocumentoResponse response = documentoService.marcarComoVisto(id, docenteId);
            return ResponseEntity.ok(ApiResponse.success("Documento marcado como visto", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al marcar documento como visto"));
        }
    }

    @PostMapping("/{id}/firmar")
    public ResponseEntity<ApiResponse<DocumentoResponse>> firmarDocumento(
            @PathVariable Integer id,
            @Valid @RequestBody FirmarDocumentoRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer docenteId = obtenerDocenteId(httpRequest);
            DocumentoResponse response = documentoService.firmarDocumento(id, docenteId, request);
            return ResponseEntity.ok(ApiResponse.success("Documento firmado exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al firmar el documento"));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DocumentoResponse>>> obtenerTodosLosDocumentos() {
        try {
            List<DocumentoResponse> documentos = documentoService.obtenerTodosLosDocumentos();
            return ResponseEntity.ok(ApiResponse.success(documentos));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener documentos"));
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
            String uploadDir = "uploads/documentos";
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
            String fileUrl = "/uploads/documentos/" + uniqueFilename;
            return ResponseEntity.ok(ApiResponse.success("Archivo subido exitosamente", fileUrl));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al subir el archivo: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}/descargar")
    public ResponseEntity<Resource> descargarDocumento(
            @PathVariable Integer id,
            HttpServletRequest request) {
        try {
            Integer docenteId = obtenerDocenteId(request);
            
            // Obtener documento y marcar como visto
            DocumentoResponse documentoResponse = documentoService.marcarComoVisto(id, docenteId);
            String archivoPath = documentoResponse.getArchivo();
            
            // Si la ruta comienza con /uploads, remover el /
            if (archivoPath.startsWith("/")) {
                archivoPath = archivoPath.substring(1);
            }
            
            // Si la ruta no es absoluta, construirla desde el directorio raíz
            Path filePath;
            if (Paths.get(archivoPath).isAbsolute()) {
                filePath = Paths.get(archivoPath);
            } else {
                filePath = Paths.get(System.getProperty("user.dir")).resolve(archivoPath);
            }
            
            Resource resource = new UrlResource(filePath.toUri());
            
            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }
            
            String contentType = "application/pdf";
            String filename = documentoResponse.getTitulo().replaceAll("[^a-zA-Z0-9._-]", "_") + ".pdf";
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                    .body(resource);
        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{id}/observaciones")
    public ResponseEntity<ApiResponse<DocumentoResponse>> agregarObservaciones(
            @PathVariable Integer id,
            @Valid @RequestBody ObservacionRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer docenteId = obtenerDocenteId(httpRequest);
            DocumentoResponse response = documentoService.agregarObservaciones(id, docenteId, request.getObservaciones());
            return ResponseEntity.ok(ApiResponse.success("Observaciones agregadas exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al agregar observaciones"));
        }
    }
}



