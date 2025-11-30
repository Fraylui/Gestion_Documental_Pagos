package com.pontificia.elp.services;

import com.pontificia.elp.dto.DocumentoRequest;
import com.pontificia.elp.dto.DocumentoResponse;
import com.pontificia.elp.dto.FirmarDocumentoRequest;
import com.pontificia.elp.entities.*;
import com.pontificia.elp.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DocumentoService {

    @Autowired
    private DocumentoRepository documentoRepository;

    @Autowired
    private DocumentoDestinatarioRepository documentoDestinatarioRepository;

    @Autowired
    private DocenteRepository docenteRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private com.pontificia.elp.services.NotificacionService notificacionService;

    @Transactional
    public DocumentoResponse crearDocumento(Integer remitenteId, DocumentoRequest request) {
        // Obtener remitente
        Usuario remitente = usuarioRepository.findById(remitenteId)
            .orElseThrow(() -> new RuntimeException("Remitente no encontrado"));

        // Validar tipo de documento
        Documento.TipoDocumento tipo;
        try {
            tipo = Documento.TipoDocumento.valueOf(request.getTipo());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Tipo de documento inválido");
        }

        // Crear documento
        Documento documento = new Documento();
        documento.setTitulo(request.getTitulo());
        documento.setDescripcion(request.getDescripcion());
        documento.setArchivo(request.getArchivo());
        documento.setTipo(tipo);
        documento.setRemitente(remitente);
        documento.setRequiereFirma(request.getRequiereFirma() != null ? request.getRequiereFirma() : true);
        documento.setEstado(Documento.EstadoDocumento.Enviado);

        documento = documentoRepository.save(documento);

        // Crear destinatarios
        for (Integer docenteId : request.getDocenteIds()) {
            Docente docente = docenteRepository.findById(docenteId)
                .orElseThrow(() -> new RuntimeException("Docente no encontrado: " + docenteId));

            DocumentoDestinatario destinatario = new DocumentoDestinatario();
            destinatario.setDocumento(documento);
            destinatario.setDocente(docente);
            destinatario.setEstado(DocumentoDestinatario.EstadoDestinatario.Enviado);

            documentoDestinatarioRepository.save(destinatario);

            // Crear notificación para el docente
            try {
                notificacionService.crearNotificacionDocumentoEnviado(
                    docente.getIdDocente(),
                    documento.getTitulo()
                );
            } catch (Exception e) {
                System.err.println("Error al crear notificación: " + e.getMessage());
            }
        }

        return convertirAResponse(documento);
    }

    public List<DocumentoResponse> obtenerDocumentosPorDocente(Integer docenteId) {
        List<DocumentoDestinatario> destinatarios = documentoDestinatarioRepository
            .findByDocenteId(docenteId);
        
        return destinatarios.stream()
            .map(dd -> convertirAResponse(dd.getDocumento()))
            .collect(Collectors.toList());
    }

    public List<DocumentoResponse> obtenerDocumentosPendientesFirma(Integer docenteId) {
        List<DocumentoDestinatario> destinatarios = documentoDestinatarioRepository
            .findByDocenteIdAndEstado(docenteId, DocumentoDestinatario.EstadoDestinatario.Enviado);
        
        return destinatarios.stream()
            .map(dd -> convertirAResponse(dd.getDocumento()))
            .collect(Collectors.toList());
    }

    @Transactional
    public DocumentoResponse marcarComoVisto(Integer documentoId, Integer docenteId) {
        DocumentoDestinatario destinatario = documentoDestinatarioRepository
            .findByDocumentoIdAndDocenteId(documentoId, docenteId)
            .orElseThrow(() -> new RuntimeException("Documento no encontrado para este docente"));

        if (destinatario.getFechaVisto() == null) {
            destinatario.setFechaVisto(LocalDateTime.now());
            destinatario.setEstado(DocumentoDestinatario.EstadoDestinatario.Visto);
            documentoDestinatarioRepository.save(destinatario);
        }

        return convertirAResponse(destinatario.getDocumento());
    }

    @Transactional
    public DocumentoResponse agregarObservaciones(Integer documentoId, Integer docenteId, String observaciones) {
        DocumentoDestinatario destinatario = documentoDestinatarioRepository
            .findByDocumentoIdAndDocenteId(documentoId, docenteId)
            .orElseThrow(() -> new RuntimeException("Documento no encontrado para este docente"));

        destinatario.setObservaciones(observaciones);
        documentoDestinatarioRepository.save(destinatario);

        // Notificar al remitente (RRHH) cuando un docente deja observaciones
        try {
            Documento documento = destinatario.getDocumento();
            String docenteNombre = destinatario.getDocente().getUsuario().getNombres() + " " + 
                                  destinatario.getDocente().getUsuario().getApellidoPaterno();
            notificacionService.crearNotificacionObservacionDocumento(
                documento.getRemitente().getIdUsuario(),
                docenteNombre,
                documento.getTitulo(),
                observaciones
            );
        } catch (Exception e) {
            // Si falla la notificación, no afecta el guardado de observaciones
            System.err.println("Error al crear notificación de observaciones: " + e.getMessage());
        }

        return convertirAResponse(destinatario.getDocumento());
    }

    @Transactional
    public DocumentoResponse firmarDocumento(Integer documentoId, Integer docenteId, 
                                             FirmarDocumentoRequest request) {
        // Verificar contraseña
        Docente docente = docenteRepository.findById(docenteId)
            .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        Usuario usuario = docente.getUsuario();
        if (!passwordEncoder.matches(request.getPassword(), usuario.getPassword())) {
            throw new RuntimeException("Contraseña incorrecta");
        }

        // Obtener destinatario
        DocumentoDestinatario destinatario = documentoDestinatarioRepository
            .findByDocumentoIdAndDocenteId(documentoId, docenteId)
            .orElseThrow(() -> new RuntimeException("Documento no encontrado para este docente"));

        // Verificar que el documento requiera firma
        if (!destinatario.getDocumento().getRequiereFirma()) {
            throw new RuntimeException("Este documento no requiere firma");
        }

        // Verificar que no esté ya firmado
        if (destinatario.getEstado() == DocumentoDestinatario.EstadoDestinatario.Firmado) {
            throw new RuntimeException("Este documento ya fue firmado");
        }

        // Generar hash de firma
        String firmaHash = generarHashFirma(documentoId, docenteId, LocalDateTime.now(), request.getPassword());

        // Actualizar destinatario
        destinatario.setFechaFirma(LocalDateTime.now());
        destinatario.setEstado(DocumentoDestinatario.EstadoDestinatario.Firmado);
        if (request.getObservaciones() != null) {
            destinatario.setObservaciones(request.getObservaciones());
        }
        documentoDestinatarioRepository.save(destinatario);

        // Actualizar documento si todos los destinatarios han firmado
        Documento documento = destinatario.getDocumento();
        List<DocumentoDestinatario> todosDestinatarios = documentoDestinatarioRepository
            .findByDocumentoId(documento.getIdDocumento());
        
        boolean todosFirmados = todosDestinatarios.stream()
            .allMatch(d -> d.getEstado() == DocumentoDestinatario.EstadoDestinatario.Firmado);
        
        if (todosFirmados) {
            documento.setEstado(Documento.EstadoDocumento.Firmado);
            documentoRepository.save(documento);
        }

        return convertirAResponse(documento);
    }

    public List<DocumentoResponse> obtenerTodosLosDocumentos() {
        List<Documento> documentos = documentoRepository.findAll();
        return documentos.stream()
            .map(this::convertirAResponse)
            .collect(Collectors.toList());
    }

    private String generarHashFirma(Integer documentoId, Integer docenteId, 
                                   LocalDateTime fecha, String password) {
        try {
            String data = documentoId + "-" + docenteId + "-" + fecha.toString() + "-" + password;
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(data.getBytes());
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
            throw new RuntimeException("Error al generar hash de firma", e);
        }
    }

    private DocumentoResponse convertirAResponse(Documento documento) {
        DocumentoResponse response = new DocumentoResponse();
        response.setIdDocumento(documento.getIdDocumento());
        response.setTitulo(documento.getTitulo());
        response.setDescripcion(documento.getDescripcion());
        response.setArchivo(documento.getArchivo());
        response.setTipo(documento.getTipo().name());
        response.setRemitenteId(documento.getRemitente().getIdUsuario());
        response.setRemitenteNombre(documento.getRemitente().getNombreCompleto());
        response.setFechaEnvio(documento.getFechaEnvio());
        response.setRequiereFirma(documento.getRequiereFirma());
        response.setEstado(documento.getEstado().name());

        // Obtener destinatarios
        List<DocumentoDestinatario> destinatarios = documentoDestinatarioRepository
            .findByDocumentoId(documento.getIdDocumento());
        
        List<DocumentoResponse.DestinatarioInfo> destinatariosInfo = destinatarios.stream()
            .map(dd -> {
                DocumentoResponse.DestinatarioInfo info = new DocumentoResponse.DestinatarioInfo();
                info.setDocenteId(dd.getDocente().getIdDocente());
                
                String docenteNombre = "N/A";
                if (dd.getDocente().getUsuario() != null) {
                    Usuario usuario = dd.getDocente().getUsuario();
                    docenteNombre = usuario.getNombres() + " " + usuario.getApellidoPaterno() + 
                                  (usuario.getApellidoMaterno() != null ? " " + usuario.getApellidoMaterno() : "");
                }
                info.setDocenteNombre(docenteNombre);
                info.setEstado(dd.getEstado().name());
                info.setFechaVisto(dd.getFechaVisto());
                info.setFechaFirma(dd.getFechaFirma());
                info.setObservaciones(dd.getObservaciones());
                return info;
            })
            .collect(Collectors.toList());
        
        response.setDestinatarios(destinatariosInfo);
        return response;
    }
}

