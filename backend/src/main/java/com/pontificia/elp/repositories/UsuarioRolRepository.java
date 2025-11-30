package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.UsuarioRol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsuarioRolRepository extends JpaRepository<UsuarioRol, Integer> {
    @Query("SELECT ur FROM UsuarioRol ur WHERE ur.usuario.idUsuario = :usuarioId")
    List<UsuarioRol> findByUsuarioId(@Param("usuarioId") Integer usuarioId);
    
    @Query("SELECT ur.rol.nombreRol FROM UsuarioRol ur WHERE ur.usuario.idUsuario = :usuarioId")
    List<String> findRolesByUsuarioId(@Param("usuarioId") Integer usuarioId);
    
    @Query("SELECT ur FROM UsuarioRol ur WHERE ur.usuario.idUsuario = :usuarioId AND ur.rol.idRol = :rolId")
    Optional<UsuarioRol> findByUsuarioIdAndRolId(@Param("usuarioId") Integer usuarioId, @Param("rolId") Integer rolId);
    
    @Query("SELECT ur FROM UsuarioRol ur WHERE ur.rol.idRol = :rolId")
    List<UsuarioRol> findByRolId(@Param("rolId") Integer rolId);
}

