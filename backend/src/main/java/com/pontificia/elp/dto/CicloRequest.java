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
public class CicloRequest {
    @NotBlank(message = "El nombre del ciclo es obligatorio")
    private String nombre;
    
    private String descripcion;
    
    @NotNull(message = "La duración en años es obligatoria")
    @Min(value = 1, message = "La duración debe ser al menos 1 año")
    private Integer duracionAnios;
    
    @NotNull(message = "El orden es obligatorio")
    @Min(value = 1, message = "El orden debe ser al menos 1")
    private Integer orden;
    
    @NotNull(message = "La carrera es obligatoria")
    private Integer carreraId;
    
    private String estado; // "Activo" o "Inactivo"
}








