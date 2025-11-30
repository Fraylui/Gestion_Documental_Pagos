package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Auditoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditoriaRepository extends JpaRepository<Auditoria, Integer> {
    @Query("SELECT a FROM Auditoria a WHERE a.usuario.idUsuario = :usuarioId")
    List<Auditoria> findByUsuarioId(@Param("usuarioId") Integer usuarioId);
    
    List<Auditoria> findByModulo(String modulo);
    List<Auditoria> findByAccion(String accion);
    
    @Query("SELECT a FROM Auditoria a WHERE a.fechaHora BETWEEN :fechaInicio AND :fechaFin ORDER BY a.fechaHora DESC")
    List<Auditoria> findByFechaHoraBetween(@Param("fechaInicio") LocalDateTime fechaInicio, 
                                          @Param("fechaFin") LocalDateTime fechaFin);
    
    @Query("SELECT a FROM Auditoria a ORDER BY a.fechaHora DESC")
    List<Auditoria> findAllOrderByFechaHoraDesc();
}

