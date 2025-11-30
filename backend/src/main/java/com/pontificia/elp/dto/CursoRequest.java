package com.pontificia.elp.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CursoRequest {
    @NotBlank(message = "El nombre del curso es obligatorio")
    private String nombreCurso;
    
    @NotBlank(message = "El código del curso es obligatorio")
    private String codigoCurso;
    
    @NotNull(message = "La carrera es obligatoria")
    private Integer carreraId;
    
    @NotNull(message = "Los créditos son obligatorios")
    @Min(value = 1, message = "Los créditos deben ser mayor a 0")
    private Integer creditos;
    
    private Integer cicloId; // ID del ciclo al que pertenece el curso (opcional)
}

