package com.pontificia.elp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String tipo = "Bearer";
    private Integer usuarioId;
    private String email;
    private String nombreCompleto;
    private String rol;
    private Long expiraEn; // en milisegundos
}
