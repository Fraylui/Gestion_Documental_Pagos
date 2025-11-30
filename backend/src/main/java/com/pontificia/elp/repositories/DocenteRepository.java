package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Docente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DocenteRepository extends JpaRepository<Docente, Integer> {
    Optional<Docente> findByCodigoDocente(String codigoDocente);
    
    @Query("SELECT d FROM Docente d WHERE d.usuario.idUsuario = :usuarioId")
    Optional<Docente> findByUsuarioId(@Param("usuarioId") Integer usuarioId);
}
