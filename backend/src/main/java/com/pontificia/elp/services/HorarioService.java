package com.pontificia.elp.services;

import com.pontificia.elp.dto.HorarioRequest;
import com.pontificia.elp.dto.HorarioResponse;
import com.pontificia.elp.entities.*;
import com.pontificia.elp.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pontificia.elp.entities.Usuario;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HorarioService {

    @Autowired
    private HorarioRepository horarioRepository;

    @Autowired
    private DocenteRepository docenteRepository;

    @Autowired
    private CursoRepository cursoRepository;

    @Autowired
    private AulaRepository aulaRepository;

    @Autowired
    private PeriodoRepository periodoRepository;

    @Autowired
    private AsistenciaRepository asistenciaRepository;

    @Autowired
    private com.pontificia.elp.services.NotificacionService notificacionService;

    @Transactional
    public HorarioResponse crearHorario(HorarioRequest request) {
        // Validar que existan las entidades
        Docente docente = docenteRepository.findById(request.getDocenteId())
            .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        Curso curso = cursoRepository.findById(request.getCursoId())
            .orElseThrow(() -> new RuntimeException("Curso no encontrado"));

        Aula aula = aulaRepository.findById(request.getAulaId())
            .orElseThrow(() -> new RuntimeException("Aula no encontrada"));

        Periodo periodo = periodoRepository.findById(request.getPeriodoId())
            .orElseThrow(() -> new RuntimeException("Período no encontrado"));

        // Validar formato de día
        Horario.DiaSemana diaSemana;
        try {
            diaSemana = Horario.DiaSemana.valueOf(request.getDiaSemana());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Día de la semana inválido");
        }

        // Parsear horas
        LocalTime horaInicio = LocalTime.parse(request.getHoraInicio());
        LocalTime horaFin = LocalTime.parse(request.getHoraFin());

        // Validar que hora fin sea mayor que hora inicio
        if (horaFin.isBefore(horaInicio) || horaFin.equals(horaInicio)) {
            throw new RuntimeException("La hora de fin debe ser mayor que la hora de inicio");
        }

        // Validar conflictos
        validarConflictos(request.getDocenteId(), request.getAulaId(), 
                         diaSemana, horaInicio, horaFin, null);

        // Crear horario
        Horario horario = new Horario();
        horario.setDocente(docente);
        horario.setCurso(curso);
        horario.setAula(aula);
        horario.setPeriodo(periodo);
        horario.setDiaSemana(diaSemana);
        horario.setHoraInicio(horaInicio);
        horario.setHoraFin(horaFin);
        horario.setSeccion(request.getSeccion()); // Agregar sección
        horario.setEstado(Horario.EstadoHorario.Activo);

        horario = horarioRepository.save(horario);

        // Crear notificación para el docente
        try {
            notificacionService.crearNotificacionHorarioAsignado(
                horario.getDocente().getIdDocente(),
                horario.getCurso().getNombreCurso(),
                horario.getDiaSemana().name(),
                horario.getHoraInicio().toString(),
                horario.getHoraFin().toString()
            );
        } catch (Exception e) {
            // Si falla la notificación, no afecta la creación del horario
            System.err.println("Error al crear notificación: " + e.getMessage());
        }

        return convertirAResponse(horario);
    }

    public List<HorarioResponse> obtenerHorariosPorDocente(Integer docenteId) {
        List<Horario> horarios = horarioRepository.findByDocenteId(docenteId);
        return horarios.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<HorarioResponse> obtenerHorariosPorPeriodo(Integer periodoId) {
        List<Horario> horarios = horarioRepository.findByPeriodoId(periodoId);
        return horarios.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<HorarioResponse> obtenerTodosLosHorarios() {
        List<Horario> horarios = horarioRepository.findAll();
        return horarios.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public HorarioResponse obtenerHorarioPorId(Integer id) {
        Horario horario = horarioRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Horario no encontrado"));
        return convertirAResponse(horario);
    }

    public List<com.pontificia.elp.dto.ConflictoHorarioResponse> detectarConflictos() {
        List<com.pontificia.elp.dto.ConflictoHorarioResponse> conflictos = new java.util.ArrayList<>();
        List<Horario> horarios = horarioRepository.findAll().stream()
            .filter(h -> h.getEstado() == Horario.EstadoHorario.Activo)
            .collect(Collectors.toList());

        // Detectar conflictos de docente
        for (int i = 0; i < horarios.size(); i++) {
            Horario h1 = horarios.get(i);
            for (int j = i + 1; j < horarios.size(); j++) {
                Horario h2 = horarios.get(j);
                
                // Conflicto de docente: mismo docente, mismo día, horarios solapados
                if (h1.getDocente().getIdDocente().equals(h2.getDocente().getIdDocente()) &&
                    h1.getDiaSemana() == h2.getDiaSemana() &&
                    haySolapamiento(h1.getHoraInicio(), h1.getHoraFin(), h2.getHoraInicio(), h2.getHoraFin())) {
                    
                    String info1 = String.format("Docente: %s, Curso: %s, Aula: %s, Día: %s, Hora: %s-%s",
                        obtenerNombreDocente(h1.getDocente()),
                        h1.getCurso().getNombreCurso(),
                        h1.getAula().getNombreAula(),
                        h1.getDiaSemana().name(),
                        h1.getHoraInicio().toString(),
                        h1.getHoraFin().toString());
                    
                    String info2 = String.format("Docente: %s, Curso: %s, Aula: %s, Día: %s, Hora: %s-%s",
                        obtenerNombreDocente(h2.getDocente()),
                        h2.getCurso().getNombreCurso(),
                        h2.getAula().getNombreAula(),
                        h2.getDiaSemana().name(),
                        h2.getHoraInicio().toString(),
                        h2.getHoraFin().toString());
                    
                    com.pontificia.elp.dto.ConflictoHorarioResponse conflicto = new com.pontificia.elp.dto.ConflictoHorarioResponse();
                    conflicto.setHorario1Id(h1.getIdHorario());
                    conflicto.setHorario1Info(info1);
                    conflicto.setHorario2Id(h2.getIdHorario());
                    conflicto.setHorario2Info(info2);
                    conflicto.setTipoConflicto("DOCENTE");
                    conflicto.setDescripcion("El docente tiene dos clases asignadas en el mismo horario");
                    conflictos.add(conflicto);
                }
                
                // Conflicto de aula: misma aula, mismo día, horarios solapados
                if (h1.getAula().getIdAula().equals(h2.getAula().getIdAula()) &&
                    h1.getDiaSemana() == h2.getDiaSemana() &&
                    haySolapamiento(h1.getHoraInicio(), h1.getHoraFin(), h2.getHoraInicio(), h2.getHoraFin())) {
                    
                    String info1 = String.format("Docente: %s, Curso: %s, Aula: %s, Día: %s, Hora: %s-%s",
                        obtenerNombreDocente(h1.getDocente()),
                        h1.getCurso().getNombreCurso(),
                        h1.getAula().getNombreAula(),
                        h1.getDiaSemana().name(),
                        h1.getHoraInicio().toString(),
                        h1.getHoraFin().toString());
                    
                    String info2 = String.format("Docente: %s, Curso: %s, Aula: %s, Día: %s, Hora: %s-%s",
                        obtenerNombreDocente(h2.getDocente()),
                        h2.getCurso().getNombreCurso(),
                        h2.getAula().getNombreAula(),
                        h2.getDiaSemana().name(),
                        h2.getHoraInicio().toString(),
                        h2.getHoraFin().toString());
                    
                    com.pontificia.elp.dto.ConflictoHorarioResponse conflicto = new com.pontificia.elp.dto.ConflictoHorarioResponse();
                    conflicto.setHorario1Id(h1.getIdHorario());
                    conflicto.setHorario1Info(info1);
                    conflicto.setHorario2Id(h2.getIdHorario());
                    conflicto.setHorario2Info(info2);
                    conflicto.setTipoConflicto("AULA");
                    conflicto.setDescripcion("El aula está ocupada por dos clases en el mismo horario");
                    conflictos.add(conflicto);
                }
            }
        }
        
        return conflictos;
    }

    private String obtenerNombreDocente(Docente docente) {
        if (docente != null && docente.getUsuario() != null) {
            Usuario usuario = docente.getUsuario();
            return usuario.getNombres() + " " + usuario.getApellidoPaterno() + 
                   (usuario.getApellidoMaterno() != null ? " " + usuario.getApellidoMaterno() : "");
        }
        return "N/A";
    }

    @Transactional
    public HorarioResponse actualizarHorario(Integer id, HorarioRequest request) {
        Horario horario = horarioRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Horario no encontrado"));

        // Validar conflictos (excluyendo el horario actual)
        Horario.DiaSemana diaSemana = Horario.DiaSemana.valueOf(request.getDiaSemana());
        LocalTime horaInicio = LocalTime.parse(request.getHoraInicio());
        LocalTime horaFin = LocalTime.parse(request.getHoraFin());

        validarConflictos(request.getDocenteId(), request.getAulaId(), 
                         diaSemana, horaInicio, horaFin, id);

        // Actualizar campos
        Docente docente = docenteRepository.findById(request.getDocenteId())
            .orElseThrow(() -> new RuntimeException("Docente no encontrado"));
        Curso curso = cursoRepository.findById(request.getCursoId())
            .orElseThrow(() -> new RuntimeException("Curso no encontrado"));
        Aula aula = aulaRepository.findById(request.getAulaId())
            .orElseThrow(() -> new RuntimeException("Aula no encontrada"));
        Periodo periodo = periodoRepository.findById(request.getPeriodoId())
            .orElseThrow(() -> new RuntimeException("Período no encontrado"));

        horario.setDocente(docente);
        horario.setCurso(curso);
        horario.setAula(aula);
        horario.setPeriodo(periodo);
        horario.setDiaSemana(diaSemana);
        horario.setHoraInicio(horaInicio);
        horario.setHoraFin(horaFin);
        horario.setSeccion(request.getSeccion()); // Agregar sección

        horario = horarioRepository.save(horario);
        return convertirAResponse(horario);
    }

    @Transactional
    public void eliminarHorario(Integer id) {
        Horario horario = horarioRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Horario no encontrado"));
        
        // Verificar si tiene asistencias asociadas usando consulta directa
        List<Asistencia> asistencias = asistenciaRepository.findByHorarioId(id);
        if (!asistencias.isEmpty()) {
            throw new RuntimeException("No se puede eliminar el horario porque tiene " + asistencias.size() + " asistencia(s) registrada(s). Por favor, elimine primero las asistencias asociadas.");
        }
        
        // Si no tiene asistencias, eliminar físicamente el horario
        horarioRepository.deleteById(id);
    }

    private void validarConflictos(Integer docenteId, Integer aulaId, 
                                   Horario.DiaSemana diaSemana,
                                   LocalTime horaInicio, LocalTime horaFin,
                                   Integer horarioIdExcluir) {
        // Validar conflicto de docente (no puede tener 2 clases a la misma hora)
        List<Horario> horariosDocente = horarioRepository.findByDocenteId(docenteId);
        for (Horario h : horariosDocente) {
            if (horarioIdExcluir != null && h.getIdHorario().equals(horarioIdExcluir)) {
                continue;
            }
            if (h.getEstado() == Horario.EstadoHorario.Activo &&
                h.getDiaSemana() == diaSemana &&
                haySolapamiento(h.getHoraInicio(), h.getHoraFin(), horaInicio, horaFin)) {
                throw new RuntimeException("El docente ya tiene una clase asignada en ese horario");
            }
        }

        // Validar conflicto de aula (no puede estar ocupada por 2 clases a la misma hora)
        List<Horario> horariosAula = horarioRepository.findAll().stream()
            .filter(h -> h.getAula().getIdAula().equals(aulaId))
            .filter(h -> horarioIdExcluir == null || !h.getIdHorario().equals(horarioIdExcluir))
            .filter(h -> h.getEstado() == Horario.EstadoHorario.Activo)
            .filter(h -> h.getDiaSemana() == diaSemana)
            .filter(h -> haySolapamiento(h.getHoraInicio(), h.getHoraFin(), horaInicio, horaFin))
            .collect(Collectors.toList());

        if (!horariosAula.isEmpty()) {
            throw new RuntimeException("El aula ya está ocupada en ese horario");
        }
    }

    private boolean haySolapamiento(LocalTime inicio1, LocalTime fin1, 
                                   LocalTime inicio2, LocalTime fin2) {
        return inicio1.isBefore(fin2) && inicio2.isBefore(fin1);
    }

    private HorarioResponse convertirAResponse(Horario horario) {
        HorarioResponse response = new HorarioResponse();
        response.setIdHorario(horario.getIdHorario());
        response.setDocenteId(horario.getDocente().getIdDocente());
        
        // Obtener nombre del docente de forma segura
        String docenteNombre = "N/A";
        if (horario.getDocente() != null && horario.getDocente().getUsuario() != null) {
            Usuario usuario = horario.getDocente().getUsuario();
            docenteNombre = usuario.getNombres() + " " + usuario.getApellidoPaterno() + 
                          (usuario.getApellidoMaterno() != null ? " " + usuario.getApellidoMaterno() : "");
        }
        response.setDocenteNombre(docenteNombre);
        response.setCodigoDocente(horario.getDocente().getCodigoDocente());
        
        response.setCursoId(horario.getCurso().getIdCurso());
        response.setCursoNombre(horario.getCurso().getNombreCurso());
        response.setCodigoCurso(horario.getCurso().getCodigoCurso());
        response.setAulaId(horario.getAula().getIdAula());
        response.setNombreAula(horario.getAula().getNombreAula());
        response.setPeriodoId(horario.getPeriodo().getIdPeriodo());
        response.setPeriodoNombre(horario.getPeriodo().getNombre());
        
        // Obtener información del ciclo desde el curso
        if (horario.getCurso() != null && horario.getCurso().getCiclo() != null) {
            response.setCicloId(horario.getCurso().getCiclo().getIdCiclo());
            response.setCicloNombre(horario.getCurso().getCiclo().getNombre());
        } else {
            response.setCicloId(null);
            response.setCicloNombre("N/A");
        }
        
        response.setDiaSemana(horario.getDiaSemana().name());
        response.setHoraInicio(horario.getHoraInicio().toString());
        response.setHoraFin(horario.getHoraFin().toString());
        response.setSeccion(horario.getSeccion());
        response.setEstado(horario.getEstado().name());
        return response;
    }
}

