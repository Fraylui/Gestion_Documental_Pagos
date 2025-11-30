package com.pontificia.elp.controllers;

import com.pontificia.elp.dto.ApiResponse;
import com.pontificia.elp.dto.UsuarioRequest;
import com.pontificia.elp.dto.UsuarioResponse;
import com.pontificia.elp.entities.*;
import com.pontificia.elp.repositories.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private UsuarioRolRepository usuarioRolRepository;

    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private DocenteRepository docenteRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<UsuarioResponse>>> obtenerUsuarios() {
        try {
            List<Usuario> usuarios = usuarioRepository.findAll();
            List<UsuarioResponse> responses = usuarios.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.success(responses));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Error al obtener usuarios: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UsuarioResponse>> obtenerUsuario(@PathVariable Integer id) {
        try {
            Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            return ResponseEntity.ok(ApiResponse.success(convertirAResponse(usuario)));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Error al obtener usuario: " + e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<ApiResponse<UsuarioResponse>> crearUsuario(
            @Valid @RequestBody UsuarioRequest request) {
        try {
            // Validar que el email no exista
            if (usuarioRepository.existsByEmail(request.getEmail())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("El email ya está registrado"));
            }

            // Validar que el DNI no exista
            if (usuarioRepository.existsByDni(request.getDni())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("El DNI ya está registrado"));
            }

            // Crear usuario
            Usuario usuario = new Usuario();
            usuario.setDni(request.getDni());
            usuario.setNombres(request.getNombres());
            usuario.setApellidoPaterno(request.getApellidoPaterno());
            usuario.setApellidoMaterno(request.getApellidoMaterno());
            usuario.setEmail(request.getEmail());
            usuario.setTelefono(request.getTelefono());
            usuario.setDireccion(request.getDireccion());
            usuario.setPassword(passwordEncoder.encode(request.getPassword()));
            
            if (request.getEstado() != null) {
                try {
                    usuario.setEstado(Usuario.EstadoUsuario.valueOf(request.getEstado()));
                } catch (IllegalArgumentException e) {
                    usuario.setEstado(Usuario.EstadoUsuario.Activo);
                }
            } else {
                usuario.setEstado(Usuario.EstadoUsuario.Activo);
            }

            usuario = usuarioRepository.save(usuario);

            // Asignar rol si se proporciona
            if (request.getRolId() != null) {
                Rol rol = rolRepository.findById(request.getRolId())
                    .orElseThrow(() -> new RuntimeException("Rol no encontrado"));
                
                UsuarioRol usuarioRol = new UsuarioRol();
                usuarioRol.setUsuario(usuario);
                usuarioRol.setRol(rol);
                usuarioRolRepository.save(usuarioRol);

                // Si el rol es "Docente", crear automáticamente el registro en la tabla docentes
                if ("Docente".equalsIgnoreCase(rol.getNombreRol())) {
                    crearDocenteAutomatico(usuario);
                }
            }

            return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Usuario creado exitosamente", convertirAResponse(usuario)));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Error al crear usuario: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UsuarioResponse>> actualizarUsuario(
            @PathVariable Integer id,
            @Valid @RequestBody UsuarioRequest request) {
        try {
            Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

            // Validar email único (excepto el actual)
            if (!usuario.getEmail().equals(request.getEmail()) && 
                usuarioRepository.existsByEmail(request.getEmail())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("El email ya está registrado"));
            }

            // Validar DNI único (excepto el actual)
            if (!usuario.getDni().equals(request.getDni()) && 
                usuarioRepository.existsByDni(request.getDni())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("El DNI ya está registrado"));
            }

            // Actualizar campos
            usuario.setDni(request.getDni());
            usuario.setNombres(request.getNombres());
            usuario.setApellidoPaterno(request.getApellidoPaterno());
            usuario.setApellidoMaterno(request.getApellidoMaterno());
            usuario.setEmail(request.getEmail());
            usuario.setTelefono(request.getTelefono());
            usuario.setDireccion(request.getDireccion());

            // Actualizar contraseña solo si se proporciona
            if (request.getPassword() != null && !request.getPassword().isEmpty()) {
                usuario.setPassword(passwordEncoder.encode(request.getPassword()));
            }

            if (request.getEstado() != null) {
                try {
                    usuario.setEstado(Usuario.EstadoUsuario.valueOf(request.getEstado()));
                } catch (IllegalArgumentException e) {
                    // Mantener el estado actual si es inválido
                }
            }

            usuario = usuarioRepository.save(usuario);

            // Actualizar rol si se proporciona
            if (request.getRolId() != null) {
                Rol rol = rolRepository.findById(request.getRolId())
                    .orElseThrow(() -> new RuntimeException("Rol no encontrado"));
                
                // Obtener rol anterior para verificar si era Docente
                List<UsuarioRol> rolesExistentes = usuarioRolRepository.findByUsuarioId(id);
                boolean eraDocente = rolesExistentes.stream()
                    .anyMatch(ur -> "Docente".equalsIgnoreCase(ur.getRol().getNombreRol()));
                
                // Eliminar roles existentes
                usuarioRolRepository.deleteAll(rolesExistentes);
                
                // Asignar nuevo rol
                UsuarioRol usuarioRol = new UsuarioRol();
                usuarioRol.setUsuario(usuario);
                usuarioRol.setRol(rol);
                usuarioRolRepository.save(usuarioRol);

                // Si el nuevo rol es "Docente" y no era docente antes, crear el registro
                boolean esDocente = "Docente".equalsIgnoreCase(rol.getNombreRol());
                if (esDocente && !eraDocente) {
                    crearDocenteAutomatico(usuario);
                }
            }

            return ResponseEntity.ok(ApiResponse.success("Usuario actualizado exitosamente", convertirAResponse(usuario)));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Error al actualizar usuario: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> eliminarUsuario(@PathVariable Integer id) {
        try {
            Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

            // Eliminar registro de docente si existe (debe hacerse antes de eliminar el usuario)
            docenteRepository.findByUsuarioId(id).ifPresent(docente -> {
                System.out.println("Eliminando docente asociado: " + docente.getCodigoDocente());
                docenteRepository.delete(docente);
            });

            // Eliminar roles asociados
            List<UsuarioRol> roles = usuarioRolRepository.findByUsuarioId(id);
            usuarioRolRepository.deleteAll(roles);

            // Eliminar usuario
            usuarioRepository.delete(usuario);

            return ResponseEntity.ok(ApiResponse.success("Usuario eliminado exitosamente", null));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            // Capturar específicamente errores de integridad referencial
            String mensajeError = e.getMessage();
            if (mensajeError != null && mensajeError.contains("viola la llave foránea")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("No se puede eliminar el usuario porque tiene registros asociados en el sistema. " +
                                          "Por favor, elimine primero los registros relacionados (horarios, asistencias, boletas, etc.)."));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Error al eliminar usuario: " + e.getMessage()));
        }
    }

    @GetMapping("/roles")
    public ResponseEntity<ApiResponse<List<Rol>>> obtenerRoles() {
        try {
            List<Rol> roles = rolRepository.findAll();
            return ResponseEntity.ok(ApiResponse.success(roles));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Error al obtener roles: " + e.getMessage()));
        }
    }

    /**
     * Endpoint para migrar usuarios existentes con rol "Docente" que no tengan registro en la tabla docentes
     * Útil para corregir datos existentes
     */
    @PostMapping("/migrar-docentes")
    public ResponseEntity<ApiResponse<String>> migrarDocentes() {
        try {
            // Obtener todos los usuarios con rol "Docente"
            Rol rolDocente = rolRepository.findByNombreRol("Docente")
                .orElseThrow(() -> new RuntimeException("Rol 'Docente' no encontrado"));

            List<UsuarioRol> usuariosDocentes = usuarioRolRepository.findByRolId(rolDocente.getIdRol());
            int docentesCreados = 0;
            int docentesExistentes = 0;

            for (UsuarioRol usuarioRol : usuariosDocentes) {
                Usuario usuario = usuarioRol.getUsuario();
                
                // Verificar si ya existe un docente para este usuario
                if (docenteRepository.findByUsuarioId(usuario.getIdUsuario()).isEmpty()) {
                    crearDocenteAutomatico(usuario);
                    docentesCreados++;
                } else {
                    docentesExistentes++;
                }
            }

            String mensaje = String.format("Migración completada. Docentes creados: %d, Docentes ya existentes: %d", 
                                          docentesCreados, docentesExistentes);
            
            return ResponseEntity.ok(ApiResponse.success(mensaje, null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Error al migrar docentes: " + e.getMessage()));
        }
    }

    private UsuarioResponse convertirAResponse(Usuario usuario) {
        UsuarioResponse response = new UsuarioResponse();
        response.setIdUsuario(usuario.getIdUsuario());
        response.setDni(usuario.getDni());
        response.setNombres(usuario.getNombres());
        response.setApellidoPaterno(usuario.getApellidoPaterno());
        response.setApellidoMaterno(usuario.getApellidoMaterno());
        response.setEmail(usuario.getEmail());
        response.setTelefono(usuario.getTelefono());
        response.setDireccion(usuario.getDireccion());
        response.setEstado(usuario.getEstado() != null ? usuario.getEstado().name() : "Activo");
        response.setFechaRegistro(usuario.getFechaRegistro());
        response.setUltimoLogin(usuario.getUltimoLogin());
        response.setNombreCompleto(usuario.getNombreCompleto());

        // Obtener roles
        List<String> roles = usuarioRolRepository.findRolesByUsuarioId(usuario.getIdUsuario());
        response.setRoles(roles);

        return response;
    }

    /**
     * Crea automáticamente un registro de docente cuando se asigna el rol "Docente" a un usuario
     */
    private void crearDocenteAutomatico(Usuario usuario) {
        try {
            // Verificar si ya existe un docente para este usuario
            if (docenteRepository.findByUsuarioId(usuario.getIdUsuario()).isPresent()) {
                System.out.println("Ya existe un docente para el usuario ID: " + usuario.getIdUsuario());
                return;
            }

            // Generar código de docente único
            String codigoDocente = generarCodigoDocente();

            // Crear docente con valores por defecto
            Docente docente = new Docente();
            docente.setUsuario(usuario);
            docente.setCodigoDocente(codigoDocente);
            docente.setTipoContrato(Docente.TipoContrato.TiempoCompleto); // Valor por defecto
            docente.setTarifaHora(new BigDecimal("50.00")); // Valor por defecto
            docente.setEstado(Docente.EstadoDocente.Activo);
            docente.setFechaIngreso(LocalDate.now());

            docenteRepository.save(docente);
            System.out.println("Docente creado automáticamente para usuario ID: " + usuario.getIdUsuario() + 
                             ", Código: " + codigoDocente);
        } catch (Exception e) {
            System.err.println("Error al crear docente automático para usuario ID: " + usuario.getIdUsuario() + 
                             " - " + e.getMessage());
            e.printStackTrace();
            // No lanzar excepción para no interrumpir la creación del usuario
        }
    }

    /**
     * Genera un código de docente único basado en el siguiente número disponible
     */
    private String generarCodigoDocente() {
        // Buscar el último código de docente
        List<Docente> docentes = docenteRepository.findAll();
        int maxNumero = 0;

        for (Docente d : docentes) {
            String codigo = d.getCodigoDocente();
            // Intentar extraer el número del código (formato: DOC001, DOC-001, etc.)
            try {
                String numeroStr = codigo.replaceAll("[^0-9]", "");
                if (!numeroStr.isEmpty()) {
                    int numero = Integer.parseInt(numeroStr);
                    if (numero > maxNumero) {
                        maxNumero = numero;
                    }
                }
            } catch (NumberFormatException e) {
                // Ignorar códigos que no tengan formato numérico
            }
        }

        // Generar nuevo código
        int nuevoNumero = maxNumero + 1;
        return String.format("DOC%03d", nuevoNumero);
    }
}






