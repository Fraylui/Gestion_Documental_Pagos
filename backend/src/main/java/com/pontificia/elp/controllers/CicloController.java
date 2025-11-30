package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.CicloRequest;
import com.pontificia.elp.entities.Carrera;
import com.pontificia.elp.entities.Ciclo;
import com.pontificia.elp.repositories.CarreraRepository;
import com.pontificia.elp.repositories.CicloRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/ciclos")
public class CicloController {

    @Autowired
    private CicloRepository cicloRepository;

    @Autowired
    private CarreraRepository carreraRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<Ciclo>> crearCiclo(@Valid @RequestBody CicloRequest request) {
        try {
            // Verificar que la carrera existe
            Optional<Carrera> carreraOpt = carreraRepository.findById(request.getCarreraId());
            if (carreraOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("La carrera especificada no existe"));
            }

            // Verificar si ya existe un ciclo con el mismo nombre en la misma carrera
            if (cicloRepository.findByNombreAndCarreraId(request.getNombre(), request.getCarreraId()).isPresent()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe un ciclo con ese nombre en esta carrera"));
            }

            Ciclo ciclo = new Ciclo();
            ciclo.setNombre(request.getNombre());
            ciclo.setDescripcion(request.getDescripcion());
            ciclo.setDuracionAnios(request.getDuracionAnios());
            ciclo.setOrden(request.getOrden());
            ciclo.setCarrera(carreraOpt.get());
            
            if (request.getEstado() != null) {
                try {
                    ciclo.setEstado(Ciclo.EstadoCiclo.valueOf(request.getEstado()));
                } catch (IllegalArgumentException e) {
                    ciclo.setEstado(Ciclo.EstadoCiclo.Activo);
                }
            } else {
                ciclo.setEstado(Ciclo.EstadoCiclo.Activo);
            }
            
            Ciclo saved = cicloRepository.save(ciclo);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Ciclo creado exitosamente", saved));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al crear el ciclo: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Ciclo>>> obtenerCiclos(
            @RequestParam(required = false) Integer carreraId) {
        try {
            List<Ciclo> ciclos;
            if (carreraId != null) {
                ciclos = cicloRepository.findByCarreraId(carreraId);
            } else {
                ciclos = cicloRepository.findAll();
            }
            return ResponseEntity.ok(ApiResponse.success(ciclos));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener los ciclos"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Ciclo>> obtenerCicloPorId(@PathVariable Integer id) {
        try {
            Optional<Ciclo> ciclo = cicloRepository.findById(id);
            if (ciclo.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success(ciclo.get()));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Ciclo no encontrado"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener el ciclo"));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Ciclo>> actualizarCiclo(
            @PathVariable Integer id,
            @Valid @RequestBody CicloRequest request) {
        try {
            Optional<Ciclo> cicloOpt = cicloRepository.findById(id);
            if (cicloOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Ciclo no encontrado"));
            }

            // Verificar si el nuevo nombre ya existe en otro ciclo de la misma carrera
            Optional<Ciclo> cicloConMismoNombre = cicloRepository.findByNombreAndCarreraId(request.getNombre(), request.getCarreraId());
            if (cicloConMismoNombre.isPresent() && !cicloConMismoNombre.get().getIdCiclo().equals(id)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe otro ciclo con ese nombre en esta carrera"));
            }

            // Verificar que la carrera existe
            Optional<Carrera> carreraOpt = carreraRepository.findById(request.getCarreraId());
            if (carreraOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("La carrera especificada no existe"));
            }

            Ciclo ciclo = cicloOpt.get();
            ciclo.setNombre(request.getNombre());
            ciclo.setDescripcion(request.getDescripcion());
            ciclo.setDuracionAnios(request.getDuracionAnios());
            ciclo.setOrden(request.getOrden());
            ciclo.setCarrera(carreraOpt.get());
            
            if (request.getEstado() != null) {
                try {
                    ciclo.setEstado(Ciclo.EstadoCiclo.valueOf(request.getEstado()));
                } catch (IllegalArgumentException e) {
                    // Mantener el estado actual si el valor es inválido
                }
            }
            
            Ciclo updated = cicloRepository.save(ciclo);
            return ResponseEntity.ok(ApiResponse.success("Ciclo actualizado exitosamente", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al actualizar el ciclo: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> eliminarCiclo(@PathVariable Integer id) {
        try {
            Optional<Ciclo> cicloOpt = cicloRepository.findById(id);
            if (cicloOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Ciclo no encontrado"));
            }

            // Verificar si tiene cursos asignados
            Ciclo ciclo = cicloOpt.get();
            if (ciclo.getCursos() != null && !ciclo.getCursos().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("No se puede eliminar el ciclo porque tiene cursos asignados"));
            }

            cicloRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.success("Ciclo eliminado exitosamente", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al eliminar el ciclo: " + e.getMessage()));
        }
    }
}








