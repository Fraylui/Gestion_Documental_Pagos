package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Tramite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TramiteRepository extends JpaRepository<Tramite, Integer> {
    @Query("SELECT t FROM Tramite t WHERE t.docente.idDocente = :docenteId")
    List<Tramite> findByDocenteId(@Param("docenteId") Integer docenteId);
    
    List<Tramite> findByEstado(Tramite.EstadoTramite estado);
    List<Tramite> findByTipo(Tramite.TipoTramite tipo);
}

