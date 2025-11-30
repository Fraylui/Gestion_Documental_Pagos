package com.pontificia.elp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TramiteResponse {
    private Integer idTramite;
    private Integer docenteId;
    private String docenteNombre;
    private String codigoDocente;
    private String tipo;
    private String titulo;
    private String descripcion;
    private String archivoAdjunto;
    private String estado;
    private LocalDateTime fechaSolicitud;
    private LocalDateTime fechaRespuesta;
    private String respuesta;
}








