package com.pontificia.elp.services;

import com.pontificia.elp.dto.NotificacionResponse;
import com.pontificia.elp.entities.*;
import com.pontificia.elp.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificacionService {

    @Autowired
    private NotificacionRepository notificacionRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private DocenteRepository docenteRepository;

    @Autowired
    private UsuarioRolRepository usuarioRolRepository;

    @Autowired
    private RolRepository rolRepository;

    @Transactional
    public NotificacionResponse crearNotificacion(Integer usuarioId, String titulo, 
                                                  String mensaje, Notificacion.TipoNotificacion tipo) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        Notificacion notificacion = new Notificacion();
        notificacion.setUsuario(usuario);
        notificacion.setTitulo(titulo);
        notificacion.setMensaje(mensaje);
        notificacion.setTipo(tipo != null ? tipo : Notificacion.TipoNotificacion.Info);
        notificacion.setLeida(false);

        notificacion = notificacionRepository.save(notificacion);
        return convertirAResponse(notificacion);
    }

    @Transactional
    public void crearNotificacionHorarioAsignado(Integer docenteId, String cursoNombre, 
                                                 String diaSemana, String horaInicio, String horaFin) {
        Docente docente = docenteRepository.findById(docenteId)
            .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        String titulo = "Nuevo horario asignado";
        String mensaje = String.format("Se te ha asignado un nuevo horario: %s - %s %s-%s", 
                                      cursoNombre, diaSemana, horaInicio, horaFin);

        crearNotificacion(docente.getUsuario().getIdUsuario(), titulo, mensaje, 
                         Notificacion.TipoNotificacion.Info);
    }

    @Transactional
    public void crearNotificacionBoletaGenerada(Integer docenteId, String mes, Integer anio) {
        Docente docente = docenteRepository.findById(docenteId)
            .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        String titulo = "Boleta de pago disponible";
        String mensaje = String.format("Tu boleta de pago de %s %d está lista para revisión", mes, anio);

        crearNotificacion(docente.getUsuario().getIdUsuario(), titulo, mensaje, 
                         Notificacion.TipoNotificacion.Alerta);
    }

    @Transactional
    public void crearNotificacionDocumentoEnviado(Integer docenteId, String tituloDocumento) {
        Docente docente = docenteRepository.findById(docenteId)
            .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        String titulo = "Nuevo documento recibido";
        String mensaje = String.format("Has recibido un nuevo documento: %s", tituloDocumento);

        crearNotificacion(docente.getUsuario().getIdUsuario(), titulo, mensaje, 
                         Notificacion.TipoNotificacion.Info);
    }

    @Transactional
    public void crearNotificacionTramiteRespondido(Integer docenteId, String tituloTramite, 
                                                   String estado, String respuesta) {
        Docente docente = docenteRepository.findById(docenteId)
            .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        String titulo = "Trámite respondido";
        String mensaje = String.format("Tu trámite '%s' ha sido %s. %s", 
                                      tituloTramite, estado.toLowerCase(), respuesta);

        Notificacion.TipoNotificacion tipo = estado.equals("Aprobado") 
            ? Notificacion.TipoNotificacion.Info 
            : Notificacion.TipoNotificacion.Alerta;

        crearNotificacion(docente.getUsuario().getIdUsuario(), titulo, mensaje, tipo);
    }

    /**
     * Notifica a todos los usuarios con rol RRHH
     */
    @Transactional
    public void notificarATodosRRHH(String titulo, String mensaje, Notificacion.TipoNotificacion tipo) {
        try {
            Rol rolRRHH = rolRepository.findByNombreRol("Recursos Humanos")
                .orElse(null);
            
            if (rolRRHH == null) {
                System.err.println("Rol 'Recursos Humanos' no encontrado");
                return;
            }
            
            // Obtener todos los usuarios con el rol RRHH
            List<UsuarioRol> todosLosUsuariosRoles = usuarioRolRepository.findAll();
            List<UsuarioRol> usuariosRRHH = todosLosUsuariosRoles.stream()
                .filter(ur -> ur.getRol() != null && ur.getRol().getIdRol().equals(rolRRHH.getIdRol()))
                .collect(Collectors.toList());
            
            if (usuariosRRHH.isEmpty()) {
                System.err.println("No se encontraron usuarios con rol RRHH");
                return;
            }
            
            for (UsuarioRol usuarioRol : usuariosRRHH) {
                if (usuarioRol.getUsuario() != null) {
                    crearNotificacion(usuarioRol.getUsuario().getIdUsuario(), titulo, mensaje, tipo);
                }
            }
        } catch (Exception e) {
            // Si falla la notificación, no afecta la operación principal
            System.err.println("Error al notificar a RRHH: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Notifica cuando Contabilidad envía una boleta a RRHH
     */
    @Transactional
    public void crearNotificacionBoletaEnviadaRRHH(String docenteNombre, String mes, Integer anio) {
        String titulo = "Nueva boleta recibida de Contabilidad";
        String mensaje = String.format("Boleta de pago de %s (%s %d) recibida para revisión y envío al docente", 
                                      docenteNombre, mes, anio);
        notificarATodosRRHH(titulo, mensaje, Notificacion.TipoNotificacion.Alerta);
    }

    /**
     * Notifica cuando un docente envía un trámite a RRHH
     */
    @Transactional
    public void crearNotificacionTramiteRecibido(String docenteNombre, String tituloTramite, String tipoTramite) {
        String titulo = "Nuevo trámite recibido";
        String mensaje = String.format("El docente %s ha enviado un trámite: '%s' (Tipo: %s)", 
                                      docenteNombre, tituloTramite, tipoTramite);
        notificarATodosRRHH(titulo, mensaje, Notificacion.TipoNotificacion.Info);
    }

    /**
     * Notifica cuando un docente deja observaciones en un documento
     */
    @Transactional
    public void crearNotificacionObservacionDocumento(Integer remitenteId, String docenteNombre, 
                                                      String tituloDocumento, String observaciones) {
        String titulo = "Observaciones en documento";
        String mensaje = String.format("El docente %s ha dejado observaciones en el documento '%s': %s", 
                                      docenteNombre, tituloDocumento, observaciones);
        crearNotificacion(remitenteId, titulo, mensaje, Notificacion.TipoNotificacion.Alerta);
    }

    public List<NotificacionResponse> obtenerNotificacionesPorUsuario(Integer usuarioId) {
        List<Notificacion> notificaciones = notificacionRepository
            .findByUsuarioIdOrderByFechaEnvioDesc(usuarioId);
        return notificaciones.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<NotificacionResponse> obtenerNotificacionesNoLeidas(Integer usuarioId) {
        List<Notificacion> notificaciones = notificacionRepository
            .findByUsuarioIdAndLeida(usuarioId, false);
        return notificaciones.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public Long contarNotificacionesNoLeidas(Integer usuarioId) {
        return notificacionRepository.countNoLeidasByUsuarioId(usuarioId);
    }

    @Transactional
    public NotificacionResponse marcarComoLeida(Integer notificacionId, Integer usuarioId) {
        Notificacion notificacion = notificacionRepository.findById(notificacionId)
            .orElseThrow(() -> new RuntimeException("Notificación no encontrada"));

        // Verificar que pertenezca al usuario
        if (!notificacion.getUsuario().getIdUsuario().equals(usuarioId)) {
            throw new RuntimeException("No tienes permiso para esta notificación");
        }

        if (!notificacion.getLeida()) {
            notificacion.setLeida(true);
            notificacion.setFechaLectura(LocalDateTime.now());
            notificacion = notificacionRepository.save(notificacion);
        }

        return convertirAResponse(notificacion);
    }

    @Transactional
    public void marcarTodasComoLeidas(Integer usuarioId) {
        List<Notificacion> notificaciones = notificacionRepository
            .findByUsuarioIdAndLeida(usuarioId, false);
        
        for (Notificacion notificacion : notificaciones) {
            notificacion.setLeida(true);
            notificacion.setFechaLectura(LocalDateTime.now());
        }
        
        notificacionRepository.saveAll(notificaciones);
    }

    private NotificacionResponse convertirAResponse(Notificacion notificacion) {
        NotificacionResponse response = new NotificacionResponse();
        response.setIdNotificacion(notificacion.getIdNotificacion());
        response.setTitulo(notificacion.getTitulo());
        response.setMensaje(notificacion.getMensaje());
        response.setTipo(notificacion.getTipo().name());
        response.setLeida(notificacion.getLeida());
        response.setFechaEnvio(notificacion.getFechaEnvio());
        response.setFechaLectura(notificacion.getFechaLectura());
        return response;
    }
}





