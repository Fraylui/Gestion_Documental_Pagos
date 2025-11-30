package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Horario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HorarioRepository extends JpaRepository<Horario, Integer> {
    @Query("SELECT h FROM Horario h WHERE h.docente.idDocente = :docenteId")
    List<Horario> findByDocenteId(@Param("docenteId") Integer docenteId);
    
    @Query("SELECT h FROM Horario h WHERE h.periodo.idPeriodo = :periodoId")
    List<Horario> findByPeriodoId(@Param("periodoId") Integer periodoId);
    
    @Query("SELECT h FROM Horario h WHERE h.docente.idDocente = :docenteId AND h.periodo.idPeriodo = :periodoId")
    List<Horario> findByDocenteIdAndPeriodoId(@Param("docenteId") Integer docenteId, @Param("periodoId") Integer periodoId);
}
