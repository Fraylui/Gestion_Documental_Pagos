package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MarcarEntradaRequest {
    
    @NotNull(message = "El horario es obligatorio")
    private Integer horarioId;
}








