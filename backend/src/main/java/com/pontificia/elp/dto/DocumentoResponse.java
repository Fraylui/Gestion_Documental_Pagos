package com.pontificia.elp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentoResponse {
    private Integer idDocumento;
    private String titulo;
    private String descripcion;
    private String archivo;
    private String tipo;
    private Integer remitenteId;
    private String remitenteNombre;
    private LocalDateTime fechaEnvio;
    private Boolean requiereFirma;
    private String estado;
    private List<DestinatarioInfo> destinatarios;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DestinatarioInfo {
        private Integer docenteId;
        private String docenteNombre;
        private String estado;
        private LocalDateTime fechaVisto;
        private LocalDateTime fechaFirma;
        private String observaciones;
    }
}



