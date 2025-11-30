package com.pontificia.elp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BoletaResponse {
    private Integer idBoleta;
    private Integer docenteId;
    private String docenteNombre;
    private String codigoDocente;
    private Integer periodoId;
    private String periodoNombre;
    private String mes;
    private Integer anio;
    private BigDecimal totalHoras;
    private Integer totalClases;
    private Integer totalAsistencias;
    private Integer totalTardanzas;
    private Integer totalFaltas;
    private BigDecimal subtotal;
    private BigDecimal descuentos;
    private BigDecimal totalNeto;
    private String estado;
    private String observaciones;
    private LocalDateTime fechaGeneracion;
    private LocalDateTime fechaEnvio;
    private LocalDateTime fechaFirma;
}





