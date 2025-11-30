package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.BoletaResponse;
import com.pontificia.elp.dto.GenerarBoletaRequest;
import com.pontificia.elp.dto.ActualizarBoletaRequest;
import com.pontificia.elp.dto.FirmarBoletaRequest;
import com.pontificia.elp.dto.ObservacionRequest;
import com.pontificia.elp.entities.Boleta;
import com.pontificia.elp.services.PagoService;
import com.pontificia.elp.services.PdfService;
import com.pontificia.elp.utils.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pagos")
@CrossOrigin(origins = "*")
public class PagoController {

    @Autowired
    private PagoService pagoService;

    @Autowired
    private PdfService pdfService;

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
        
        // Obtener docenteId desde usuarioId
        return docenteRepository.findByUsuarioId(usuarioId)
            .map(d -> d.getIdDocente())
            .orElseThrow(() -> new RuntimeException("Docente no encontrado para este usuario"));
    }

    @PostMapping("/generar-boleta")
    public ResponseEntity<ApiResponse<BoletaResponse>> generarBoleta(
            @Valid @RequestBody GenerarBoletaRequest request) {
        try {
            BoletaResponse response = pagoService.generarBoleta(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Boleta generada exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al generar la boleta"));
        }
    }

    @GetMapping("/mis-boletas")
    public ResponseEntity<ApiResponse<List<BoletaResponse>>> obtenerMisBoletas(
            HttpServletRequest request) {
        try {
            Integer docenteId = obtenerDocenteId(request);
            List<BoletaResponse> boletas = pagoService.obtenerBoletasPorDocente(docenteId);
            return ResponseEntity.ok(ApiResponse.success(boletas));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener boletas"));
        }
    }

    @GetMapping("/boletas")
    public ResponseEntity<ApiResponse<List<BoletaResponse>>> obtenerBoletas(
            @RequestParam(required = false) Integer docenteId,
            @RequestParam(required = false) Integer periodoId) {
        try {
            List<BoletaResponse> boletas;
            
            if (docenteId != null) {
                boletas = pagoService.obtenerBoletasPorDocente(docenteId);
            } else if (periodoId != null) {
                boletas = pagoService.obtenerBoletasPorPeriodo(periodoId);
            } else {
                boletas = pagoService.obtenerTodasLasBoletas();
            }
            
            return ResponseEntity.ok(ApiResponse.success(boletas));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener boletas"));
        }
    }

    @GetMapping("/boletas/{id}")
    public ResponseEntity<ApiResponse<BoletaResponse>> obtenerBoletaPorId(@PathVariable Integer id) {
        try {
            BoletaResponse boleta = pagoService.obtenerBoletaPorId(id);
            return ResponseEntity.ok(ApiResponse.success(boleta));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener la boleta"));
        }
    }

    @PutMapping("/boletas/{id}/estado")
    public ResponseEntity<ApiResponse<BoletaResponse>> actualizarEstadoBoleta(
            @PathVariable Integer id,
            @RequestParam String estado) {
        try {
            Boleta.EstadoBoleta nuevoEstado = Boleta.EstadoBoleta.valueOf(estado);
            BoletaResponse response = pagoService.actualizarEstadoBoleta(id, nuevoEstado);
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

    @PutMapping("/boletas/{id}")
    public ResponseEntity<ApiResponse<BoletaResponse>> actualizarBoleta(
            @PathVariable Integer id,
            @Valid @RequestBody ActualizarBoletaRequest request) {
        try {
            BoletaResponse response = pagoService.actualizarBoleta(id, request);
            return ResponseEntity.ok(ApiResponse.success("Boleta actualizada exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al actualizar la boleta"));
        }
    }

    @PostMapping("/boletas/{id}/enviar-rrhh")
    public ResponseEntity<ApiResponse<BoletaResponse>> enviarARrhh(@PathVariable Integer id) {
        try {
            BoletaResponse response = pagoService.actualizarEstadoBoleta(id, Boleta.EstadoBoleta.EnviadaRRHH);
            return ResponseEntity.ok(ApiResponse.success("Boleta enviada a RRHH exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al enviar la boleta a RRHH"));
        }
    }

    @PostMapping("/boletas/{id}/firmar")
    public ResponseEntity<ApiResponse<BoletaResponse>> firmarBoleta(
            @PathVariable Integer id,
            @Valid @RequestBody FirmarBoletaRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer docenteId = obtenerDocenteId(httpRequest);
            BoletaResponse response = pagoService.firmarBoleta(id, docenteId, request.getPassword());
            return ResponseEntity.ok(ApiResponse.success("Boleta firmada exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al firmar la boleta"));
        }
    }

    @GetMapping("/boletas/{id}/pdf")
    public ResponseEntity<?> descargarPdf(@PathVariable Integer id, HttpServletRequest request) {
        try {
            // Verificar que el docente solo pueda descargar sus propias boletas
            Integer docenteId = obtenerDocenteId(request);
            BoletaResponse boleta = pagoService.obtenerBoletaPorId(id);
            
            // Verificar que la boleta pertenece al docente
            if (!boleta.getDocenteId().equals(docenteId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("No tienes permiso para acceder a esta boleta"));
            }
            
            // Generar el PDF
            byte[] pdfBytes = pdfService.generarPdfBoleta(boleta);
            
            // Configurar headers para descarga
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            String filename = "Boleta_" + boleta.getCodigoDocente() + "_" + 
                             boleta.getMes() + "_" + boleta.getAnio() + ".pdf";
            headers.setContentDispositionFormData("attachment", filename);
            headers.setContentLength(pdfBytes.length);
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al generar PDF: " + e.getMessage()));
        }
    }

    @PostMapping("/boletas/{id}/observaciones")
    public ResponseEntity<ApiResponse<BoletaResponse>> dejarObservaciones(
            @PathVariable Integer id,
            @Valid @RequestBody ObservacionRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer docenteId = obtenerDocenteId(httpRequest);
            
            // Verificar que la boleta pertenece al docente
            BoletaResponse boleta = pagoService.obtenerBoletaPorId(id);
            if (!boleta.getDocenteId().equals(docenteId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("No tienes permiso para dejar observaciones en esta boleta"));
            }
            
            // Actualizar boleta con observaciones
            ActualizarBoletaRequest actualizarRequest = new ActualizarBoletaRequest();
            actualizarRequest.setObservaciones(request.getObservaciones());
            BoletaResponse response = pagoService.actualizarBoleta(id, actualizarRequest);
            
            return ResponseEntity.ok(ApiResponse.success("Observaciones enviadas exitosamente", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al enviar observaciones"));
        }
    }
}

