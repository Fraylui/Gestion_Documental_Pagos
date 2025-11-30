package com.pontificia.elp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AsistenciaResponse {
    private Integer idAsistencia;
    private Integer docenteId;
    private String docenteNombre;
    private Integer horarioId;
    private String cursoNombre;
    private String nombreAula;
    private LocalDate fecha;
    private String horaEntrada;
    private String horaSalida;
    private Integer minutosTardanza;
    private String estado;
    private BigDecimal horasTrabajadas;
    private BigDecimal montoPagar;
    private BigDecimal descuento;
    private String observaciones;
}








