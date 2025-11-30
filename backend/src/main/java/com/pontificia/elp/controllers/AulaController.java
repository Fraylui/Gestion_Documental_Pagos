package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.AulaRequest;
import com.pontificia.elp.entities.Aula;
import com.pontificia.elp.repositories.AulaRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/aulas")
public class AulaController {

    @Autowired
    private AulaRepository aulaRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<Aula>> crearAula(@Valid @RequestBody AulaRequest request) {
        try {
            // Verificar si ya existe un aula con el mismo nombre
            if (aulaRepository.findByNombreAula(request.getNombreAula()).isPresent()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe un aula con ese nombre"));
            }

            Aula aula = new Aula();
            aula.setNombreAula(request.getNombreAula());
            aula.setCapacidad(request.getCapacidad());
            
            Aula saved = aulaRepository.save(aula);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Aula creada exitosamente", saved));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al crear el aula: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Aula>>> obtenerAulas() {
        try {
            List<Aula> aulas = aulaRepository.findAll();
            return ResponseEntity.ok(ApiResponse.success(aulas));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener las aulas"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Aula>> obtenerAulaPorId(@PathVariable Integer id) {
        try {
            Optional<Aula> aula = aulaRepository.findById(id);
            if (aula.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success(aula.get()));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Aula no encontrada"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener el aula"));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Aula>> actualizarAula(
            @PathVariable Integer id,
            @Valid @RequestBody AulaRequest request) {
        try {
            Optional<Aula> aulaOpt = aulaRepository.findById(id);
            if (aulaOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Aula no encontrada"));
            }

            Aula aula = aulaOpt.get();
            
            // Verificar si el nuevo nombre ya existe en otro aula
            Optional<Aula> aulaConMismoNombre = aulaRepository.findByNombreAula(request.getNombreAula());
            if (aulaConMismoNombre.isPresent() && !aulaConMismoNombre.get().getIdAula().equals(id)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe otro aula con ese nombre"));
            }

            aula.setNombreAula(request.getNombreAula());
            aula.setCapacidad(request.getCapacidad());
            
            Aula updated = aulaRepository.save(aula);
            return ResponseEntity.ok(ApiResponse.success("Aula actualizada exitosamente", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al actualizar el aula: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> eliminarAula(@PathVariable Integer id) {
        try {
            Optional<Aula> aulaOpt = aulaRepository.findById(id);
            if (aulaOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Aula no encontrada"));
            }

            // Verificar si tiene horarios asignados
            Aula aula = aulaOpt.get();
            if (aula.getHorarios() != null && !aula.getHorarios().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("No se puede eliminar el aula porque tiene horarios asignados"));
            }

            aulaRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.success("Aula eliminada exitosamente", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al eliminar el aula: " + e.getMessage()));
        }
    }
}








