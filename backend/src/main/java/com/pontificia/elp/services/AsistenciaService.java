package com.pontificia.elp.services;

import com.pontificia.elp.dto.AsistenciaResponse;
import com.pontificia.elp.dto.MarcarEntradaRequest;
import com.pontificia.elp.dto.MarcarSalidaRequest;
import com.pontificia.elp.entities.*;
import com.pontificia.elp.repositories.*;
import com.pontificia.elp.entities.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AsistenciaService {

    private static final int TOLERANCIA_MINUTOS = 5;
    private static final double PORCENTAJE_DESCUENTO_TARDANZA = 0.10; // 10%

    @Autowired
    private AsistenciaRepository asistenciaRepository;

    @Autowired
    private HorarioRepository horarioRepository;

    @Autowired
    private DocenteRepository docenteRepository;

    @Transactional
    public AsistenciaResponse marcarEntrada(Integer docenteId, MarcarEntradaRequest request) {
        // Buscar horario
        Horario horario = horarioRepository.findById(request.getHorarioId())
            .orElseThrow(() -> new RuntimeException("Horario no encontrado"));

        // Verificar que el horario pertenezca al docente
        if (!horario.getDocente().getIdDocente().equals(docenteId)) {
            throw new RuntimeException("No tienes permiso para marcar asistencia en este horario");
        }

        // Verificar que el horario esté activo
        if (horario.getEstado() != Horario.EstadoHorario.Activo) {
            throw new RuntimeException("El horario no está activo");
        }

        LocalDate fechaActual = LocalDate.now();
        LocalTime horaActual = LocalTime.now();

        // Verificar si ya existe una asistencia para este día y horario
        Asistencia asistenciaExistente = asistenciaRepository.findAll().stream()
            .filter(a -> a.getDocente().getIdDocente().equals(docenteId))
            .filter(a -> a.getHorario().getIdHorario().equals(request.getHorarioId()))
            .filter(a -> a.getFecha().equals(fechaActual))
            .findFirst()
            .orElse(null);

        if (asistenciaExistente != null && asistenciaExistente.getHoraEntrada() != null) {
            throw new RuntimeException("Ya has marcado entrada para esta clase hoy");
        }

        // Crear nueva asistencia o usar la existente
        Asistencia asistencia;
        if (asistenciaExistente != null) {
            asistencia = asistenciaExistente;
        } else {
            asistencia = new Asistencia();
            asistencia.setDocente(horario.getDocente());
            asistencia.setHorario(horario);
            asistencia.setFecha(fechaActual);
        }

        // Calcular tardanza
        LocalTime horaProgramada = horario.getHoraInicio();
        LocalTime horaLimite = horaProgramada.plusMinutes(TOLERANCIA_MINUTOS);
        
        int minutosTardanza = 0;
        Asistencia.EstadoAsistencia estado;
        
        if (horaActual.isAfter(horaLimite)) {
            minutosTardanza = (int) ChronoUnit.MINUTES.between(horaLimite, horaActual);
            estado = Asistencia.EstadoAsistencia.Tardanza;
        } else {
            estado = Asistencia.EstadoAsistencia.Presente;
        }

        // Calcular monto y descuento
        BigDecimal montoPagar = calcularMonto(horario, minutosTardanza);
        BigDecimal descuento = calcularDescuento(horario, minutosTardanza);

        // Guardar asistencia
        asistencia.setHoraEntrada(horaActual);
        asistencia.setMinutosTardanza(minutosTardanza);
        asistencia.setEstado(estado);
        asistencia.setMontoPagar(montoPagar);
        asistencia.setDescuento(descuento);

        asistencia = asistenciaRepository.save(asistencia);

        return convertirAResponse(asistencia);
    }

    @Transactional
    public AsistenciaResponse marcarSalida(Integer docenteId, MarcarSalidaRequest request) {
        // Buscar asistencia
        Asistencia asistencia = asistenciaRepository.findById(request.getAsistenciaId())
            .orElseThrow(() -> new RuntimeException("Asistencia no encontrada"));

        // Verificar que pertenezca al docente
        if (!asistencia.getDocente().getIdDocente().equals(docenteId)) {
            throw new RuntimeException("No tienes permiso para marcar salida en esta asistencia");
        }

        // Verificar que ya haya marcado entrada
        if (asistencia.getHoraEntrada() == null) {
            throw new RuntimeException("Debes marcar entrada primero");
        }

        // Verificar que no haya marcado salida
        if (asistencia.getHoraSalida() != null) {
            throw new RuntimeException("Ya has marcado salida para esta clase");
        }

        LocalTime horaActual = LocalTime.now();
        asistencia.setHoraSalida(horaActual);

        // Calcular horas trabajadas
        long minutosTrabajados = ChronoUnit.MINUTES.between(
            asistencia.getHoraEntrada(), 
            horaActual
        );
        BigDecimal horasTrabajadas = BigDecimal.valueOf(minutosTrabajados)
            .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

        asistencia.setHorasTrabajadas(horasTrabajadas);

        // Recalcular monto si es necesario (basado en horas reales trabajadas)
        Horario horario = asistencia.getHorario();
        BigDecimal horasProgramadas = BigDecimal.valueOf(
            ChronoUnit.MINUTES.between(horario.getHoraInicio(), horario.getHoraFin())
        ).divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

        // Si trabajó menos horas, ajustar monto proporcionalmente
        if (horasTrabajadas.compareTo(horasProgramadas) < 0) {
            BigDecimal factor = horasTrabajadas.divide(horasProgramadas, 4, RoundingMode.HALF_UP);
            BigDecimal montoBase = horario.getDocente().getTarifaHora()
                .multiply(horasProgramadas);
            BigDecimal nuevoMonto = montoBase.multiply(factor);
            asistencia.setMontoPagar(nuevoMonto.subtract(asistencia.getDescuento()));
        }

        asistencia = asistenciaRepository.save(asistencia);

        return convertirAResponse(asistencia);
    }

    public List<AsistenciaResponse> obtenerAsistenciasPorDocente(Integer docenteId) {
        List<Asistencia> asistencias = asistenciaRepository.findByDocenteId(docenteId);
        return asistencias.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<AsistenciaResponse> obtenerAsistenciasPorDocenteYFecha(
            Integer docenteId, LocalDate fechaInicio, LocalDate fechaFin) {
        List<Asistencia> asistencias = asistenciaRepository
            .findByDocenteIdAndFechaBetween(docenteId, fechaInicio, fechaFin);
        return asistencias.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<AsistenciaResponse> obtenerTodasLasAsistencias() {
        List<Asistencia> asistencias = asistenciaRepository.findAll();
        return asistencias.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    private BigDecimal calcularMonto(Horario horario, int minutosTardanza) {
        Docente docente = horario.getDocente();
        BigDecimal tarifaHora = docente.getTarifaHora();

        // Calcular horas de la clase
        long minutosClase = ChronoUnit.MINUTES.between(
            horario.getHoraInicio(), 
            horario.getHoraFin()
        );
        BigDecimal horasClase = BigDecimal.valueOf(minutosClase)
            .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

        // Monto base
        BigDecimal montoBase = tarifaHora.multiply(horasClase);

        // Aplicar descuento si hay tardanza
        if (minutosTardanza > 0) {
            BigDecimal descuento = montoBase.multiply(BigDecimal.valueOf(PORCENTAJE_DESCUENTO_TARDANZA));
            return montoBase.subtract(descuento);
        }

        return montoBase;
    }

    private BigDecimal calcularDescuento(Horario horario, int minutosTardanza) {
        if (minutosTardanza <= 0) {
            return BigDecimal.ZERO;
        }

        Docente docente = horario.getDocente();
        BigDecimal tarifaHora = docente.getTarifaHora();

        long minutosClase = ChronoUnit.MINUTES.between(
            horario.getHoraInicio(), 
            horario.getHoraFin()
        );
        BigDecimal horasClase = BigDecimal.valueOf(minutosClase)
            .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

        BigDecimal montoBase = tarifaHora.multiply(horasClase);
        return montoBase.multiply(BigDecimal.valueOf(PORCENTAJE_DESCUENTO_TARDANZA));
    }

    private AsistenciaResponse convertirAResponse(Asistencia asistencia) {
        AsistenciaResponse response = new AsistenciaResponse();
        response.setIdAsistencia(asistencia.getIdAsistencia());
        response.setDocenteId(asistencia.getDocente().getIdDocente());
        
        // Obtener nombre del docente
        String docenteNombre = "N/A";
        if (asistencia.getDocente() != null && asistencia.getDocente().getUsuario() != null) {
            Usuario usuario = asistencia.getDocente().getUsuario();
            docenteNombre = usuario.getNombres() + " " + usuario.getApellidoPaterno() + 
                          (usuario.getApellidoMaterno() != null ? " " + usuario.getApellidoMaterno() : "");
        }
        response.setDocenteNombre(docenteNombre);
        
        response.setHorarioId(asistencia.getHorario().getIdHorario());
        response.setCursoNombre(asistencia.getHorario().getCurso().getNombreCurso());
        response.setNombreAula(asistencia.getHorario().getAula().getNombreAula());
        response.setFecha(asistencia.getFecha());
        response.setHoraEntrada(asistencia.getHoraEntrada() != null ? asistencia.getHoraEntrada().toString() : null);
        response.setHoraSalida(asistencia.getHoraSalida() != null ? asistencia.getHoraSalida().toString() : null);
        response.setMinutosTardanza(asistencia.getMinutosTardanza());
        response.setEstado(asistencia.getEstado().name());
        response.setHorasTrabajadas(asistencia.getHorasTrabajadas());
        response.setMontoPagar(asistencia.getMontoPagar());
        response.setDescuento(asistencia.getDescuento());
        response.setObservaciones(asistencia.getObservaciones());
        return response;
    }
}

