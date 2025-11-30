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
        List<Docente> docentes = docenteRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success(docentes));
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

