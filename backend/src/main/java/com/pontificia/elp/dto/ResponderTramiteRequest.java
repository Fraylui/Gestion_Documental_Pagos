package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResponderTramiteRequest {
    
    @NotNull(message = "El estado es obligatorio")
    @NotBlank(message = "El estado es obligatorio")
    private String estado; // Aprobado, Rechazado
    
    @NotNull(message = "La respuesta es obligatoria")
    @NotBlank(message = "La respuesta es obligatoria")
    private String respuesta;
}








