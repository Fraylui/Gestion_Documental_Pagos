package com.pontificia.elp.services;

import com.pontificia.elp.dto.AuditoriaResponse;
import com.pontificia.elp.entities.*;
import com.pontificia.elp.repositories.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditoriaService {

    @Autowired
    private AuditoriaRepository auditoriaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public void registrarAccion(Integer usuarioId, String accion, String modulo, 
                               String descripcion, String ip) {
        Auditoria auditoria = new Auditoria();
        
        if (usuarioId != null) {
            Usuario usuario = usuarioRepository.findById(usuarioId).orElse(null);
            auditoria.setUsuario(usuario);
        }
        
        auditoria.setAccion(accion);
        auditoria.setModulo(modulo);
        auditoria.setDescripcion(descripcion);
        auditoria.setIp(ip);
        auditoria.setFechaHora(LocalDateTime.now());

        auditoriaRepository.save(auditoria);
    }

    public String obtenerIpCliente(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }

    public List<AuditoriaResponse> obtenerAuditoriaPorUsuario(Integer usuarioId) {
        List<Auditoria> auditorias = auditoriaRepository.findByUsuarioId(usuarioId);
        return auditorias.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<AuditoriaResponse> obtenerAuditoriaPorModulo(String modulo) {
        List<Auditoria> auditorias = auditoriaRepository.findByModulo(modulo);
        return auditorias.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<AuditoriaResponse> obtenerTodasLasAuditorias() {
        List<Auditoria> auditorias = auditoriaRepository.findAllOrderByFechaHoraDesc();
        return auditorias.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    public List<AuditoriaResponse> obtenerAuditoriaPorRango(LocalDateTime fechaInicio, 
                                                            LocalDateTime fechaFin) {
        List<Auditoria> auditorias = auditoriaRepository
            .findByFechaHoraBetween(fechaInicio, fechaFin);
        return auditorias.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    private AuditoriaResponse convertirAResponse(Auditoria auditoria) {
        AuditoriaResponse response = new AuditoriaResponse();
        response.setIdAuditoria(auditoria.getIdAuditoria());
        
        if (auditoria.getUsuario() != null) {
            response.setUsuarioId(auditoria.getUsuario().getIdUsuario());
            response.setUsuarioNombre(auditoria.getUsuario().getNombreCompleto());
        }
        
        response.setAccion(auditoria.getAccion());
        response.setModulo(auditoria.getModulo());
        response.setDescripcion(auditoria.getDescripcion());
        response.setFechaHora(auditoria.getFechaHora());
        response.setIp(auditoria.getIp());
        return response;
    }
}








