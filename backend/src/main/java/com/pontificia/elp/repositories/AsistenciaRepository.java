package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Asistencia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AsistenciaRepository extends JpaRepository<Asistencia, Integer> {
    @Query("SELECT a FROM Asistencia a WHERE a.docente.idDocente = :docenteId")
    List<Asistencia> findByDocenteId(@Param("docenteId") Integer docenteId);
    
    @Query("SELECT a FROM Asistencia a WHERE a.docente.idDocente = :docenteId AND a.fecha BETWEEN :fechaInicio AND :fechaFin")
    List<Asistencia> findByDocenteIdAndFechaBetween(@Param("docenteId") Integer docenteId, 
                                                     @Param("fechaInicio") LocalDate fechaInicio, 
                                                     @Param("fechaFin") LocalDate fechaFin);
    
    @Query("SELECT a FROM Asistencia a WHERE a.horario.idHorario = :horarioId")
    List<Asistencia> findByHorarioId(@Param("horarioId") Integer horarioId);
}
