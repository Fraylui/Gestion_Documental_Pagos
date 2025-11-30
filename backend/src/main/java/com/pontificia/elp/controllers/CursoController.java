package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.CursoRequest;
import com.pontificia.elp.entities.Carrera;
import com.pontificia.elp.entities.Curso;
import com.pontificia.elp.repositories.CarreraRepository;
import com.pontificia.elp.repositories.CicloRepository;
import com.pontificia.elp.repositories.CursoRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/cursos")
public class CursoController {

    @Autowired
    private CursoRepository cursoRepository;

    @Autowired
    private CarreraRepository carreraRepository;
    
    @Autowired
    private CicloRepository cicloRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<Curso>> crearCurso(@Valid @RequestBody CursoRequest request) {
        try {
            // Verificar si ya existe un curso con el mismo código
            if (cursoRepository.findByCodigoCurso(request.getCodigoCurso()).isPresent()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe un curso con ese código"));
            }

            // Verificar que la carrera existe
            Optional<Carrera> carreraOpt = carreraRepository.findById(request.getCarreraId());
            if (carreraOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("La carrera especificada no existe"));
            }

            Curso curso = new Curso();
            curso.setNombreCurso(request.getNombreCurso());
            curso.setCodigoCurso(request.getCodigoCurso());
            curso.setCarrera(carreraOpt.get());
            curso.setCreditos(request.getCreditos());
            
            // Asignar ciclo si se proporciona
            if (request.getCicloId() != null) {
                cicloRepository.findById(request.getCicloId()).ifPresent(curso::setCiclo);
            }
            
            Curso saved = cursoRepository.save(curso);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Curso creado exitosamente", saved));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al crear el curso: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Curso>>> obtenerCursos(
            @RequestParam(required = false) Integer carreraId) {
        try {
            List<Curso> cursos;
            if (carreraId != null) {
                cursos = cursoRepository.findByCarreraId(carreraId);
            } else {
                cursos = cursoRepository.findAll();
            }
            return ResponseEntity.ok(ApiResponse.success(cursos));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener los cursos"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Curso>> obtenerCursoPorId(@PathVariable Integer id) {
        try {
            Optional<Curso> curso = cursoRepository.findById(id);
            if (curso.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success(curso.get()));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Curso no encontrado"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener el curso"));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Curso>> actualizarCurso(
            @PathVariable Integer id,
            @Valid @RequestBody CursoRequest request) {
        try {
            Optional<Curso> cursoOpt = cursoRepository.findById(id);
            if (cursoOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Curso no encontrado"));
            }

            // Verificar si el nuevo código ya existe en otro curso
            Optional<Curso> cursoConMismoCodigo = cursoRepository.findByCodigoCurso(request.getCodigoCurso());
            if (cursoConMismoCodigo.isPresent() && !cursoConMismoCodigo.get().getIdCurso().equals(id)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Ya existe otro curso con ese código"));
            }

            // Verificar que la carrera existe
            Optional<Carrera> carreraOpt = carreraRepository.findById(request.getCarreraId());
            if (carreraOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("La carrera especificada no existe"));
            }

            Curso curso = cursoOpt.get();
            curso.setNombreCurso(request.getNombreCurso());
            curso.setCodigoCurso(request.getCodigoCurso());
            curso.setCarrera(carreraOpt.get());
            curso.setCreditos(request.getCreditos());
            
            // Asignar ciclo si se proporciona
            if (request.getCicloId() != null) {
                cicloRepository.findById(request.getCicloId()).ifPresent(curso::setCiclo);
            }
            
            Curso updated = cursoRepository.save(curso);
            return ResponseEntity.ok(ApiResponse.success("Curso actualizado exitosamente", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al actualizar el curso: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> eliminarCurso(@PathVariable Integer id) {
        try {
            Optional<Curso> cursoOpt = cursoRepository.findById(id);
            if (cursoOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Curso no encontrado"));
            }

            // Verificar si tiene horarios asignados
            Curso curso = cursoOpt.get();
            if (curso.getHorarios() != null && !curso.getHorarios().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("No se puede eliminar el curso porque tiene horarios asignados"));
            }

            cursoRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.success("Curso eliminado exitosamente", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al eliminar el curso: " + e.getMessage()));
        }
    }
}

