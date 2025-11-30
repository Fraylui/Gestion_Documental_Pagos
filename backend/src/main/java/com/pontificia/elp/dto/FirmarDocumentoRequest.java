package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FirmarDocumentoRequest {
    
    @NotBlank(message = "La contraseña es obligatoria")
    private String password;
    
    private String observaciones;
}








