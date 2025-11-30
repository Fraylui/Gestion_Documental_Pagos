package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.CarreraRequest;
import com.pontificia.elp.entities.Carrera;
import com.pontificia.elp.repositories.CarreraRepository;
import com.pontificia.elp.repositories.CursoRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/carreras")
public class CarreraController {

    @Autowired
    private CarreraRepository carreraRepository;

    @Autowired
    private CursoRepository cursoRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<Carrera>> crearCarrera(@Valid @RequestBody CarreraRequest request) {
        try {
            // Verificar si ya existe una carrera con el mismo código
            if (carreraRepository.findByCodigo(request.getCodigo()).isPresent()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe una carrera con ese código"));
            }

            Carrera carrera = new Carrera();
            carrera.setNombreCarrera(request.getNombreCarrera());
            carrera.setCodigo(request.getCodigo());
            
            Carrera saved = carreraRepository.save(carrera);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Carrera creada exitosamente", saved));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al crear la carrera: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Carrera>>> obtenerCarreras() {
        try {
            List<Carrera> carreras = carreraRepository.findAll();
            return ResponseEntity.ok(ApiResponse.success(carreras));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener las carreras"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Carrera>> obtenerCarreraPorId(@PathVariable Integer id) {
        try {
            Optional<Carrera> carrera = carreraRepository.findById(id);
            if (carrera.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success(carrera.get()));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Carrera no encontrada"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener la carrera"));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Carrera>> actualizarCarrera(
            @PathVariable Integer id,
            @Valid @RequestBody CarreraRequest request) {
        try {
            Optional<Carrera> carreraOpt = carreraRepository.findById(id);
            if (carreraOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Carrera no encontrada"));
            }

            // Verificar si el nuevo código ya existe en otra carrera
            Optional<Carrera> carreraConMismoCodigo = carreraRepository.findByCodigo(request.getCodigo());
            if (carreraConMismoCodigo.isPresent() && !carreraConMismoCodigo.get().getIdCarrera().equals(id)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe otra carrera con ese código"));
            }

            Carrera carrera = carreraOpt.get();
            carrera.setNombreCarrera(request.getNombreCarrera());
            carrera.setCodigo(request.getCodigo());
            
            Carrera updated = carreraRepository.save(carrera);
            return ResponseEntity.ok(ApiResponse.success("Carrera actualizada exitosamente", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al actualizar la carrera: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> eliminarCarrera(@PathVariable Integer id) {
        try {
            Optional<Carrera> carreraOpt = carreraRepository.findById(id);
            if (carreraOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Carrera no encontrada"));
            }

            // Verificar si tiene cursos asignados
            List<com.pontificia.elp.entities.Curso> cursos = cursoRepository.findByCarreraId(id);
            if (!cursos.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("No se puede eliminar la carrera porque tiene cursos asignados"));
            }

            carreraRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.success("Carrera eliminada exitosamente", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al eliminar la carrera: " + e.getMessage()));
        }
    }
}

