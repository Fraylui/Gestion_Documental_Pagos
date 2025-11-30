package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.entities.*;
import com.pontificia.elp.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalogos")
public class CatalogoController {

    @Autowired
    private PeriodoRepository periodoRepository;

    @Autowired
    private CarreraRepository carreraRepository;

    @Autowired
    private CursoRepository cursoRepository;

    @Autowired
    private AulaRepository aulaRepository;

    @Autowired
    private DocenteRepository docenteRepository;
    
    @Autowired
    private CicloRepository cicloRepository;

    @GetMapping("/periodos")
    public ResponseEntity<ApiResponse<List<Periodo>>> obtenerPeriodos() {
        List<Periodo> periodos = periodoRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success(periodos));
    }

    @GetMapping("/carreras")
    public ResponseEntity<ApiResponse<List<Carrera>>> obtenerCarreras() {
        List<Carrera> carreras = carreraRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success(carreras));
    }

    @GetMapping("/cursos")
    public ResponseEntity<ApiResponse<List<Curso>>> obtenerCursos(
            @RequestParam(required = false) Integer carreraId) {
        List<Curso> cursos;
        if (carreraId != null) {
            cursos = cursoRepository.findByCarreraId(carreraId);
        } else {
            cursos = cursoRepository.findAll();
        }
        return ResponseEntity.ok(ApiResponse.success(cursos));
    }

    @GetMapping("/aulas")
    public ResponseEntity<ApiResponse<List<Aula>>> obtenerAulas() {
        List<Aula> aulas = aulaRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success(aulas));
    }

    @GetMapping("/docentes")
    public ResponseEntity<ApiResponse<List<Docente>>> obtenerDocentes() {
        try {
            List<Docente> docentes = docenteRepository.findAll();
            
            // Log para debugging
            System.out.println("==========================================");
            System.out.println("CATÁLOGO DE DOCENTES - DEBUG");
            System.out.println("Total docentes encontrados en BD: " + docentes.size());
            System.out.println("==========================================");
            
            docentes.forEach(docente -> {
                System.out.println("Docente ID: " + docente.getIdDocente() + 
                                 ", Código: " + docente.getCodigoDocente() + 
                                 ", Estado: " + docente.getEstado() +
                                 ", Tipo Contrato: " + docente.getTipoContrato() +
                                 ", Usuario ID: " + (docente.getUsuario() != null ? docente.getUsuario().getIdUsuario() : "NULL") +
                                 ", Usuario Email: " + (docente.getUsuario() != null ? 
                                     docente.getUsuario().getEmail() : "NULL") +
                                 ", Usuario Nombre: " + (docente.getUsuario() != null ? 
                                     docente.getUsuario().getNombres() + " " + docente.getUsuario().getApellidoPaterno() : "NULL"));
            });
            
            System.out.println("==========================================");
            
            // Retornar todos los docentes
            // Nota: Todos los docentes DEBEN tener un usuario asociado (nullable = false en la entidad)
            return ResponseEntity.ok(ApiResponse.success(docentes));
        } catch (Exception e) {
            System.err.println("ERROR al obtener docentes: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al obtener los docentes: " + e.getMessage()));
        }
    }
    
    @GetMapping("/ciclos")
    public ResponseEntity<ApiResponse<List<com.pontificia.elp.entities.Ciclo>>> obtenerCiclos(
            @RequestParam(required = false) Integer carreraId) {
        List<com.pontificia.elp.entities.Ciclo> ciclos;
        if (carreraId != null) {
            ciclos = cicloRepository.findByCarreraId(carreraId);
        } else {
            ciclos = cicloRepository.findAll();
        }
        return ResponseEntity.ok(ApiResponse.success(ciclos));
    }
}

