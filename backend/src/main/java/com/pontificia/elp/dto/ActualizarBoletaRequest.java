package com.pontificia.elp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActualizarBoletaRequest {
    private BigDecimal subtotal;
    private BigDecimal descuentos;
    private BigDecimal totalNeto;
    private String observaciones;
}




