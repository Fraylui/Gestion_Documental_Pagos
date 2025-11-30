package com.pontificia.elp.services;

import com.pontificia.elp.dto.BoletaResponse;
import com.pontificia.elp.dto.GenerarBoletaRequest;
import com.pontificia.elp.entities.*;
import com.pontificia.elp.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PagoService {

    @Autowired
    private BoletaRepository boletaRepository;

    @Autowired
    private AsistenciaRepository asistenciaRepository;

    @Autowired
    private HorarioRepository horarioRepository;

    @Autowired
    private DocenteRepository docenteRepository;

    @Autowired
    private PeriodoRepository periodoRepository;

    @Autowired
    private com.pontificia.elp.services.NotificacionService notificacionService;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Transactional
    public BoletaResponse generarBoleta(GenerarBoletaRequest request) {
        // Verificar que no exista ya una boleta para este docente, mes y año
        Boleta boletaExistente = boletaRepository
            .findByDocenteIdAndPeriodoIdAndMesAndAnio(
                request.getDocenteId(),
                request.getPeriodoId(),
                request.getMes(),
                request.getAnio()
            )
            .orElse(null);

        if (boletaExistente != null) {
            throw new RuntimeException("Ya existe una boleta para este docente, mes y año");
        }

        // Obtener docente y período
        Docente docente = docenteRepository.findById(request.getDocenteId())
            .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        Periodo periodo = periodoRepository.findById(request.getPeriodoId())
            .orElseThrow(() -> new RuntimeException("Período no encontrado"));

        // Calcular rango de fechas del mes
        YearMonth yearMonth = YearMonth.of(request.getAnio(), obtenerNumeroMes(request.getMes()));
        LocalDate fechaInicio = yearMonth.atDay(1);
        LocalDate fechaFin = yearMonth.atEndOfMonth();

        // Obtener horarios del docente en el período
        List<Horario> horarios = horarioRepository.findByDocenteIdAndPeriodoId(
            request.getDocenteId(),
            request.getPeriodoId()
        );

        // Contar clases programadas (días del mes que corresponden a cada horario)
        int totalClases = calcularTotalClases(horarios, fechaInicio, fechaFin);

        // Obtener asistencias del mes
        List<Asistencia> asistencias = asistenciaRepository
            .findByDocenteIdAndFechaBetween(request.getDocenteId(), fechaInicio, fechaFin);

        // Calcular estadísticas
        int totalAsistencias = 0;
        int totalTardanzas = 0;
        int totalFaltas = 0;
        BigDecimal totalHoras = BigDecimal.ZERO;
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal descuentos = BigDecimal.ZERO;

        for (Asistencia asistencia : asistencias) {
            if (asistencia.getEstado() == Asistencia.EstadoAsistencia.Presente) {
                totalAsistencias++;
            } else if (asistencia.getEstado() == Asistencia.EstadoAsistencia.Tardanza) {
                totalAsistencias++;
                totalTardanzas++;
            } else if (asistencia.getEstado() == Asistencia.EstadoAsistencia.Falta) {
                totalFaltas++;
            }

            if (asistencia.getHorasTrabajadas() != null) {
                totalHoras = totalHoras.add(asistencia.getHorasTrabajadas());
            }

            if (asistencia.getMontoPagar() != null) {
                subtotal = subtotal.add(asistencia.getMontoPagar());
            }

            if (asistencia.getDescuento() != null) {
                descuentos = descuentos.add(asistencia.getDescuento());
            }
        }

        // Calcular faltas (clases programadas - asistencias - tardanzas)
        totalFaltas = totalClases - totalAsistencias - totalTardanzas;
        if (totalFaltas < 0) totalFaltas = 0;

        // Calcular total neto
        BigDecimal totalNeto = subtotal.subtract(descuentos);
        if (totalNeto.compareTo(BigDecimal.ZERO) < 0) {
            totalNeto = BigDecimal.ZERO;
        }

        // Crear boleta
        Boleta boleta = new Boleta();
        boleta.setDocente(docente);
        boleta.setPeriodo(periodo);
        boleta.setMes(request.getMes());
        boleta.setAnio(request.getAnio());
        boleta.setTotalHoras(totalHoras);
        boleta.setTotalClases(totalClases);
        boleta.setTotalAsistencias(totalAsistencias);
        boleta.setTotalTardanzas(totalTardanzas);
        boleta.setTotalFaltas(totalFaltas);
        boleta.setSubtotal(subtotal);
        boleta.setDescuentos(descuentos);
        boleta.setTotalNeto(totalNeto);
        boleta.setEstado(Boleta.EstadoBoleta.Generada);

        boleta = boletaRepository.save(boleta);

        // Crear notificación para el docente
        try {
            notificacionService.crearNotificacionBoletaGenerada(
                boleta.getDocente().getIdDocente(),
                boleta.getMes(),
                boleta.getAnio()
            );
        } catch (Exception e) {
            // Si falla la notificación, no afecta la generación de la boleta
            System.err.println("Error al crear notificación: " + e.getMessage());
        }

        return convertirAResponse(boleta);
    }

    public List<BoletaResponse> obtenerBoletasPorDocente(Integer docenteId) {
        List<Boleta> boletas = boletaRepository.findByDocenteId(docenteId);
        return boletas.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<BoletaResponse> obtenerBoletasPorPeriodo(Integer periodoId) {
        List<Boleta> boletas = boletaRepository.findByPeriodoId(periodoId);
        return boletas.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<BoletaResponse> obtenerTodasLasBoletas() {
        List<Boleta> boletas = boletaRepository.findAll();
        return boletas.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public BoletaResponse obtenerBoletaPorId(Integer id) {
        Boleta boleta = boletaRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Boleta no encontrada"));
        return convertirAResponse(boleta);
    }

    @Transactional
    public BoletaResponse actualizarEstadoBoleta(Integer id, Boleta.EstadoBoleta nuevoEstado) {
        Boleta boleta = boletaRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Boleta no encontrada"));
        
        Boleta.EstadoBoleta estadoAnterior = boleta.getEstado();
        boleta.setEstado(nuevoEstado);
        
        if (nuevoEstado == Boleta.EstadoBoleta.EnviadaRRHH || nuevoEstado == Boleta.EstadoBoleta.EnviadaDocente) {
            boleta.setFechaEnvio(java.time.LocalDateTime.now());
        } else if (nuevoEstado == Boleta.EstadoBoleta.Firmada) {
            boleta.setFechaFirma(java.time.LocalDateTime.now());
        }
        
        boleta = boletaRepository.save(boleta);
        
        // Notificar a RRHH cuando Contabilidad envía una boleta
        if (estadoAnterior != Boleta.EstadoBoleta.EnviadaRRHH && nuevoEstado == Boleta.EstadoBoleta.EnviadaRRHH) {
            try {
                String docenteNombre = boleta.getDocente().getUsuario().getNombres() + " " + 
                                      boleta.getDocente().getUsuario().getApellidoPaterno();
                notificacionService.crearNotificacionBoletaEnviadaRRHH(
                    docenteNombre, boleta.getMes(), boleta.getAnio()
                );
            } catch (Exception e) {
                // Si falla la notificación, no afecta la actualización del estado
                System.err.println("Error al crear notificación de boleta: " + e.getMessage());
            }
        }
        
        return convertirAResponse(boleta);
    }

    @Transactional
    public BoletaResponse actualizarBoleta(Integer id, com.pontificia.elp.dto.ActualizarBoletaRequest request) {
        Boleta boleta = boletaRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Boleta no encontrada"));
        
        if (request.getSubtotal() != null) {
            boleta.setSubtotal(request.getSubtotal());
        }
        if (request.getDescuentos() != null) {
            boleta.setDescuentos(request.getDescuentos());
        }
        if (request.getTotalNeto() != null) {
            boleta.setTotalNeto(request.getTotalNeto());
        }
        if (request.getObservaciones() != null) {
            boleta.setObservaciones(request.getObservaciones());
            boleta.setEstado(Boleta.EstadoBoleta.Observada);
        }
        
        boleta = boletaRepository.save(boleta);
        return convertirAResponse(boleta);
    }

    @Transactional
    public BoletaResponse firmarBoleta(Integer id, Integer docenteId, String password) {
        Boleta boleta = boletaRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Boleta no encontrada"));
        
        // Verificar que la boleta pertenece al docente
        if (!boleta.getDocente().getIdDocente().equals(docenteId)) {
            throw new RuntimeException("No tienes permiso para firmar esta boleta");
        }
        
        // Verificar que el estado permite la firma
        if (boleta.getEstado() != Boleta.EstadoBoleta.EnviadaDocente) {
            throw new RuntimeException("Esta boleta no está disponible para firmar");
        }
        
        // Verificar contraseña del docente
        Docente docente = boleta.getDocente();
        Usuario usuario = docente.getUsuario();
        if (!passwordEncoder.matches(password, usuario.getPassword())) {
            throw new RuntimeException("Contraseña incorrecta");
        }
        
        // Generar hash de firma
        String firmaHash = generarHashFirma(boleta, password);
        boleta.setFirmaHash(firmaHash);
        boleta.setEstado(Boleta.EstadoBoleta.Firmada);
        boleta.setFechaFirma(java.time.LocalDateTime.now());
        
        boleta = boletaRepository.save(boleta);
        return convertirAResponse(boleta);
    }
    
    private String generarHashFirma(Boleta boleta, String password) {
        try {
            String datos = boleta.getIdBoleta() + "|" + boleta.getDocente().getIdDocente() + "|" + 
                          java.time.LocalDateTime.now().toString() + "|" + password;
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(datos.getBytes());
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("Error al generar hash de firma");
        }
    }

    private int calcularTotalClases(List<Horario> horarios, LocalDate fechaInicio, LocalDate fechaFin) {
        int total = 0;
        
        for (Horario horario : horarios) {
            if (horario.getEstado() != Horario.EstadoHorario.Activo) {
                continue;
            }
            
            // Contar cuántas veces cae este día de la semana en el rango de fechas
            LocalDate fecha = fechaInicio;
            while (!fecha.isAfter(fechaFin)) {
                String diaSemana = obtenerDiaSemana(fecha);
                if (horario.getDiaSemana().name().equals(diaSemana)) {
                    total++;
                }
                fecha = fecha.plusDays(1);
            }
        }
        
        return total;
    }

    private String obtenerDiaSemana(LocalDate fecha) {
        int dia = fecha.getDayOfWeek().getValue();
        String[] dias = {"", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"};
        return dias[dia];
    }

    private int obtenerNumeroMes(String mes) {
        String[] meses = {
            "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
            "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
        };
        for (int i = 0; i < meses.length; i++) {
            if (meses[i].equalsIgnoreCase(mes)) {
                return i + 1;
            }
        }
        throw new RuntimeException("Mes inválido: " + mes);
    }

    private BoletaResponse convertirAResponse(Boleta boleta) {
        BoletaResponse response = new BoletaResponse();
        response.setIdBoleta(boleta.getIdBoleta());
        response.setDocenteId(boleta.getDocente().getIdDocente());
        
        // Obtener nombre del docente
        String docenteNombre = "N/A";
        if (boleta.getDocente() != null && boleta.getDocente().getUsuario() != null) {
            Usuario usuario = boleta.getDocente().getUsuario();
            docenteNombre = usuario.getNombres() + " " + usuario.getApellidoPaterno() + 
                          (usuario.getApellidoMaterno() != null ? " " + usuario.getApellidoMaterno() : "");
        }
        response.setDocenteNombre(docenteNombre);
        response.setCodigoDocente(boleta.getDocente().getCodigoDocente());
        
        response.setPeriodoId(boleta.getPeriodo().getIdPeriodo());
        response.setPeriodoNombre(boleta.getPeriodo().getNombre());
        response.setMes(boleta.getMes());
        response.setAnio(boleta.getAnio());
        response.setTotalHoras(boleta.getTotalHoras());
        response.setTotalClases(boleta.getTotalClases());
        response.setTotalAsistencias(boleta.getTotalAsistencias());
        response.setTotalTardanzas(boleta.getTotalTardanzas());
        response.setTotalFaltas(boleta.getTotalFaltas());
        response.setSubtotal(boleta.getSubtotal());
        response.setDescuentos(boleta.getDescuentos());
        response.setTotalNeto(boleta.getTotalNeto());
        response.setEstado(boleta.getEstado().name());
        response.setObservaciones(boleta.getObservaciones());
        response.setFechaGeneracion(boleta.getFechaGeneracion());
        response.setFechaEnvio(boleta.getFechaEnvio());
        response.setFechaFirma(boleta.getFechaFirma());
        return response;
    }
}

