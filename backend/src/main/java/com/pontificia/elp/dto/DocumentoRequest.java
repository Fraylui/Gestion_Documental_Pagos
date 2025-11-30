package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentoRequest {
    
    @NotNull(message = "El título es obligatorio")
    private String titulo;
    
    private String descripcion;
    
    @NotNull(message = "El archivo es obligatorio")
    private String archivo; // Ruta del archivo
    
    @NotNull(message = "El tipo es obligatorio")
    private String tipo; // Contrato, Boleta, Comunicado, etc.
    
    @NotNull(message = "Los destinatarios son obligatorios")
    private List<Integer> docenteIds; // IDs de los docentes destinatarios
    
    private Boolean requiereFirma = true;
}








