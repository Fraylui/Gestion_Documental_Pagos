package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Boleta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BoletaRepository extends JpaRepository<Boleta, Integer> {
    @Query("SELECT b FROM Boleta b WHERE b.docente.idDocente = :docenteId")
    List<Boleta> findByDocenteId(@Param("docenteId") Integer docenteId);
    
    @Query("SELECT b FROM Boleta b WHERE b.docente.idDocente = :docenteId AND b.mes = :mes AND b.anio = :anio")
    List<Boleta> findByDocenteIdAndMesAndAnio(@Param("docenteId") Integer docenteId, 
                                               @Param("mes") String mes, 
                                               @Param("anio") Integer anio);
    
    @Query("SELECT b FROM Boleta b WHERE b.periodo.idPeriodo = :periodoId")
    List<Boleta> findByPeriodoId(@Param("periodoId") Integer periodoId);
    
    @Query("SELECT b FROM Boleta b WHERE b.docente.idDocente = :docenteId AND b.periodo.idPeriodo = :periodoId AND b.mes = :mes AND b.anio = :anio")
    Optional<Boleta> findByDocenteIdAndPeriodoIdAndMesAndAnio(
        @Param("docenteId") Integer docenteId, 
        @Param("periodoId") Integer periodoId, 
        @Param("mes") String mes, 
        @Param("anio") Integer anio
    );
}

