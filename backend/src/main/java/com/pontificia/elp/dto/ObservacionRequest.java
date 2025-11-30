package com.pontificia.elp.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ObservacionRequest {
    @NotBlank(message = "Las observaciones no pueden estar vacías")
    private String observaciones;
}



