package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GenerarBoletaRequest {
    
    @NotNull(message = "El docente es obligatorio")
    private Integer docenteId;
    
    @NotNull(message = "El período es obligatorio")
    private Integer periodoId;
    
    @NotNull(message = "El mes es obligatorio")
    private String mes; // "Enero", "Febrero", etc.
    
    @NotNull(message = "El año es obligatorio")
    private Integer anio;
}








