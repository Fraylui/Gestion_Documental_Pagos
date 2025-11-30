package com.pontificia.elp.config;

import com.pontificia.elp.entities.Usuario;
import com.pontificia.elp.repositories.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Inicializador de datos que asegura que las contraseñas estén correctamente hasheadas
 */
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("=== INICIALIZANDO CONTRASEÑAS ===");
        
        // Contraseña por defecto para todos los usuarios
        String defaultPassword = "123456";
        String correctHash = passwordEncoder.encode(defaultPassword);
        
        System.out.println("Hash generado para '123456': " + correctHash);
        
        // Actualizar contraseñas de usuarios de prueba si no coinciden
        List<String> testEmails = List.of(
            "ana.torres@pontificia.edu",
            "carlos.vega@pontificia.edu",
            "maria.gonzalez@pontificia.edu",
            "luis.ramirez@pontificia.edu",
            "admin@pontificia.edu"
        );
        
        for (String email : testEmails) {
            usuarioRepository.findByEmail(email).ifPresent(usuario -> {
                // Verificar si la contraseña actual funciona
                if (!passwordEncoder.matches(defaultPassword, usuario.getPassword())) {
                    System.out.println("Actualizando contraseña para: " + email);
                    usuario.setPassword(correctHash);
                    usuarioRepository.save(usuario);
                    System.out.println("✓ Contraseña actualizada para: " + email);
                } else {
                    System.out.println("✓ Contraseña correcta para: " + email);
                }
            });
        }
        
        System.out.println("=== INICIALIZACIÓN COMPLETA ===");
    }
}

