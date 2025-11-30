package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MarcarSalidaRequest {
    
    @NotNull(message = "El ID de asistencia es obligatorio")
    private Integer asistenciaId;
}








