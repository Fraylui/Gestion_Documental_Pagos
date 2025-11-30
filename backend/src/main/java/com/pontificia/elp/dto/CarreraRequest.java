package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CarreraRequest {
    @NotBlank(message = "El nombre de la carrera es obligatorio")
    private String nombreCarrera;
    
    @NotBlank(message = "El código de la carrera es obligatorio")
    private String codigo;
}








