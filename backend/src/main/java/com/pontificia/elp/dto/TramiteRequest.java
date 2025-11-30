package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TramiteRequest {
    
    @NotNull(message = "El tipo es obligatorio")
    @NotBlank(message = "El tipo es obligatorio")
    private String tipo; // Permiso, Licencia, Certificado, etc.
    
    @NotNull(message = "El título es obligatorio")
    @NotBlank(message = "El título es obligatorio")
    private String titulo;
    
    @NotNull(message = "La descripción es obligatoria")
    @NotBlank(message = "La descripción es obligatoria")
    private String descripcion;
    
    private String archivoAdjunto; // Ruta del archivo opcional
}








