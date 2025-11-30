package com.pontificia.elp.services;

import com.pontificia.elp.dto.LoginRequest;
import com.pontificia.elp.dto.LoginResponse;
import com.pontificia.elp.entities.Usuario;
import com.pontificia.elp.repositories.UsuarioRepository;
import com.pontificia.elp.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private com.pontificia.elp.repositories.UsuarioRolRepository usuarioRolRepository;
    
    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public LoginResponse login(LoginRequest request) {
        System.out.println("=== LOGIN INTENT ===");
        System.out.println("Email: " + request.getEmail());
        
        // Buscar usuario por email
        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(request.getEmail());
        
        if (usuarioOpt.isEmpty()) {
            System.out.println("ERROR: Usuario no encontrado");
            throw new RuntimeException("Credenciales inválidas");
        }

        Usuario usuario = usuarioOpt.get();
        System.out.println("Usuario encontrado: " + usuario.getEmail());
        System.out.println("Estado: " + usuario.getEstado());
        System.out.println("Password hash en BD: " + usuario.getPassword());

        // Verificar que el usuario esté activo
        if (usuario.getEstado() != Usuario.EstadoUsuario.Activo) {
            System.out.println("ERROR: Usuario inactivo");
            throw new RuntimeException("Usuario inactivo o bloqueado");
        }

        // Verificar contraseña
        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), usuario.getPassword());
        System.out.println("Password matches: " + passwordMatches);
        
        if (!passwordMatches) {
            System.out.println("ERROR: Contraseña incorrecta");
            throw new RuntimeException("Credenciales inválidas");
        }

        // Obtener rol del usuario
        String rol = obtenerRolUsuario(usuario.getIdUsuario());

        // Generar token JWT
        String token = jwtUtil.generateToken(
            usuario.getEmail(),
            usuario.getIdUsuario(),
            rol
        );

        // Actualizar último login
        usuario.setUltimoLogin(java.time.LocalDateTime.now());
        usuarioRepository.save(usuario);

        // Crear respuesta
        LoginResponse response = new LoginResponse();
        response.setToken(token);
        response.setUsuarioId(usuario.getIdUsuario());
        response.setEmail(usuario.getEmail());
        response.setNombreCompleto(usuario.getNombreCompleto());
        response.setRol(rol);
        response.setExpiraEn(jwtUtil.extractExpiration(token).getTime() - System.currentTimeMillis());

        return response;
    }

    private String obtenerRolUsuario(Integer usuarioId) {
        // Obtener el primer rol del usuario
        List<String> roles = usuarioRolRepository.findRolesByUsuarioId(usuarioId);
        System.out.println("Roles encontrados para usuario " + usuarioId + ": " + roles);
        if (roles.isEmpty()) {
            System.out.println("ERROR: Usuario sin rol asignado");
            throw new RuntimeException("Usuario sin rol asignado");
        }
        String rol = roles.get(0); // Retornar el primer rol
        System.out.println("Rol seleccionado: " + rol);
        return rol;
    }
}
