package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Documento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentoRepository extends JpaRepository<Documento, Integer> {
    @Query("SELECT d FROM Documento d WHERE d.remitente.idUsuario = :remitenteId")
    List<Documento> findByRemitenteId(@Param("remitenteId") Integer remitenteId);
    
    List<Documento> findByTipo(Documento.TipoDocumento tipo);
    List<Documento> findByEstado(Documento.EstadoDocumento estado);
}

