package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HorarioRequest {
    
    @NotNull(message = "El docente es obligatorio")
    private Integer docenteId;
    
    @NotNull(message = "El curso es obligatorio")
    private Integer cursoId;
    
    @NotNull(message = "El aula es obligatoria")
    private Integer aulaId;
    
    @NotNull(message = "El período es obligatorio")
    private Integer periodoId;
    
    @NotNull(message = "El día de la semana es obligatorio")
    private String diaSemana;
    
    @NotNull(message = "La hora de inicio es obligatoria")
    private String horaInicio; // Formato: "HH:mm"
    
    @NotNull(message = "La hora de fin es obligatoria")
    private String horaFin; // Formato: "HH:mm"
    
    private String seccion; // Ej: "A", "B", "C" (opcional)
}

