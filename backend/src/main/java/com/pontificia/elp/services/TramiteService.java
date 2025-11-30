package com.pontificia.elp.services;

import com.pontificia.elp.dto.ResponderTramiteRequest;
import com.pontificia.elp.dto.TramiteRequest;
import com.pontificia.elp.dto.TramiteResponse;
import com.pontificia.elp.entities.*;
import com.pontificia.elp.repositories.*;
import com.pontificia.elp.entities.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TramiteService {

    @Autowired
    private TramiteRepository tramiteRepository;

    @Autowired
    private DocenteRepository docenteRepository;

    @Autowired
    private com.pontificia.elp.services.NotificacionService notificacionService;

    @Transactional
    public TramiteResponse crearTramite(Integer docenteId, TramiteRequest request) {
        // Obtener docente
        Docente docente = docenteRepository.findById(docenteId)
            .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        // Validar tipo
        Tramite.TipoTramite tipo;
        try {
            tipo = Tramite.TipoTramite.valueOf(request.getTipo());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Tipo de trámite inválido");
        }

        // Crear trámite
        Tramite tramite = new Tramite();
        tramite.setDocente(docente);
        tramite.setTipo(tipo);
        tramite.setTitulo(request.getTitulo());
        tramite.setDescripcion(request.getDescripcion());
        tramite.setArchivoAdjunto(request.getArchivoAdjunto());
        tramite.setEstado(Tramite.EstadoTramite.Recibido);

        tramite = tramiteRepository.save(tramite);

        // Notificar a RRHH cuando un docente envía un trámite
        try {
            String docenteNombre = docente.getUsuario().getNombres() + " " + 
                                  docente.getUsuario().getApellidoPaterno();
            notificacionService.crearNotificacionTramiteRecibido(
                docenteNombre, request.getTitulo(), request.getTipo()
            );
        } catch (Exception e) {
            // Si falla la notificación, no afecta la creación del trámite
            System.err.println("Error al crear notificación de trámite: " + e.getMessage());
        }

        return convertirAResponse(tramite);
    }

    public List<TramiteResponse> obtenerTramitesPorDocente(Integer docenteId) {
        List<Tramite> tramites = tramiteRepository.findByDocenteId(docenteId);
        return tramites.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<TramiteResponse> obtenerTramitesPorEstado(Tramite.EstadoTramite estado) {
        List<Tramite> tramites = tramiteRepository.findByEstado(estado);
        return tramites.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<TramiteResponse> obtenerTodosLosTramites() {
        List<Tramite> tramites = tramiteRepository.findAll();
        return tramites.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public TramiteResponse obtenerTramitePorId(Integer id) {
        Tramite tramite = tramiteRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Trámite no encontrado"));
        return convertirAResponse(tramite);
    }

    @Transactional
    public TramiteResponse responderTramite(Integer id, ResponderTramiteRequest request) {
        Tramite tramite = tramiteRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Trámite no encontrado"));

        // Validar estado
        Tramite.EstadoTramite nuevoEstado;
        try {
            nuevoEstado = Tramite.EstadoTramite.valueOf(request.getEstado());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Estado inválido");
        }

        // Verificar que el estado sea Aprobado o Rechazado
        if (nuevoEstado != Tramite.EstadoTramite.Aprobado && 
            nuevoEstado != Tramite.EstadoTramite.Rechazado) {
            throw new RuntimeException("Solo se puede aprobar o rechazar un trámite");
        }

        // Actualizar trámite
        tramite.setEstado(nuevoEstado);
        tramite.setRespuesta(request.getRespuesta());
        tramite.setFechaRespuesta(LocalDateTime.now());

        tramite = tramiteRepository.save(tramite);

        // Crear notificación para el docente
        try {
            notificacionService.crearNotificacionTramiteRespondido(
                tramite.getDocente().getIdDocente(),
                tramite.getTitulo(),
                nuevoEstado.name(),
                request.getRespuesta()
            );
        } catch (Exception e) {
            System.err.println("Error al crear notificación: " + e.getMessage());
        }

        return convertirAResponse(tramite);
    }

    @Transactional
    public TramiteResponse cambiarEstadoTramite(Integer id, Tramite.EstadoTramite nuevoEstado) {
        Tramite tramite = tramiteRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Trámite no encontrado"));

        tramite.setEstado(nuevoEstado);
        
        if (nuevoEstado == Tramite.EstadoTramite.Aprobado || 
            nuevoEstado == Tramite.EstadoTramite.Rechazado) {
            if (tramite.getFechaRespuesta() == null) {
                tramite.setFechaRespuesta(LocalDateTime.now());
            }
        }

        tramite = tramiteRepository.save(tramite);
        return convertirAResponse(tramite);
    }

    private TramiteResponse convertirAResponse(Tramite tramite) {
        TramiteResponse response = new TramiteResponse();
        response.setIdTramite(tramite.getIdTramite());
        response.setDocenteId(tramite.getDocente().getIdDocente());
        
        // Obtener nombre del docente
        String docenteNombre = "N/A";
        if (tramite.getDocente() != null && tramite.getDocente().getUsuario() != null) {
            Usuario usuario = tramite.getDocente().getUsuario();
            docenteNombre = usuario.getNombres() + " " + usuario.getApellidoPaterno() + 
                          (usuario.getApellidoMaterno() != null ? " " + usuario.getApellidoMaterno() : "");
        }
        response.setDocenteNombre(docenteNombre);
        response.setCodigoDocente(tramite.getDocente().getCodigoDocente());
        
        response.setTipo(tramite.getTipo().name());
        response.setTitulo(tramite.getTitulo());
        response.setDescripcion(tramite.getDescripcion());
        response.setArchivoAdjunto(tramite.getArchivoAdjunto());
        response.setEstado(tramite.getEstado().name());
        response.setFechaSolicitud(tramite.getFechaSolicitud());
        response.setFechaRespuesta(tramite.getFechaRespuesta());
        response.setRespuesta(tramite.getRespuesta());
        return response;
    }
}

