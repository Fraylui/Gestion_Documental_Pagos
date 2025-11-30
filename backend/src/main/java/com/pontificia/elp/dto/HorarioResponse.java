package com.pontificia.elp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HorarioResponse {
    private Integer idHorario;
    private Integer docenteId;
    private String docenteNombre;
    private String codigoDocente;
    private Integer cursoId;
    private String cursoNombre;
    private String codigoCurso;
    private Integer aulaId;
    private String nombreAula;
    private Integer periodoId;
    private String periodoNombre;
    private Integer cicloId;
    private String cicloNombre;
    private String diaSemana;
    private String horaInicio;
    private String horaFin;
    private String seccion;
    private String estado;
}

