package com.pontificia.elp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuditoriaResponse {
    private Integer idAuditoria;
    private Integer usuarioId;
    private String usuarioNombre;
    private String accion;
    private String modulo;
    private String descripcion;
    private LocalDateTime fechaHora;
    private String ip;
}








