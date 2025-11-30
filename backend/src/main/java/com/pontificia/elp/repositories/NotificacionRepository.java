package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Notificacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificacionRepository extends JpaRepository<Notificacion, Integer> {
    @Query("SELECT n FROM Notificacion n WHERE n.usuario.idUsuario = :usuarioId")
    List<Notificacion> findByUsuarioId(@Param("usuarioId") Integer usuarioId);
    
    @Query("SELECT n FROM Notificacion n WHERE n.usuario.idUsuario = :usuarioId AND n.leida = :leida")
    List<Notificacion> findByUsuarioIdAndLeida(@Param("usuarioId") Integer usuarioId, @Param("leida") Boolean leida);
    
    @Query("SELECT COUNT(n) FROM Notificacion n WHERE n.usuario.idUsuario = :usuarioId AND n.leida = false")
    Long countNoLeidasByUsuarioId(@Param("usuarioId") Integer usuarioId);
    
    @Query("SELECT n FROM Notificacion n WHERE n.usuario.idUsuario = :usuarioId ORDER BY n.fechaEnvio DESC")
    List<Notificacion> findByUsuarioIdOrderByFechaEnvioDesc(@Param("usuarioId") Integer usuarioId);
}

