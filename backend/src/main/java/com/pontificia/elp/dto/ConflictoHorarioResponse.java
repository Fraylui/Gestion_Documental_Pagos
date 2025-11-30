package com.pontificia.elp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ConflictoHorarioResponse {
    private Integer horario1Id;
    private String horario1Info; // "Docente: X, Curso: Y, Aula: Z, Día: Lunes, Hora: 08:00-10:00"
    private Integer horario2Id;
    private String horario2Info;
    private String tipoConflicto; // "DOCENTE" o "AULA"
    private String descripcion; // Descripción del conflicto
}








