package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.DocumentoDestinatario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DocumentoDestinatarioRepository extends JpaRepository<DocumentoDestinatario, Integer> {
    @Query("SELECT dd FROM DocumentoDestinatario dd WHERE dd.docente.idDocente = :docenteId")
    List<DocumentoDestinatario> findByDocenteId(@Param("docenteId") Integer docenteId);
    
    @Query("SELECT dd FROM DocumentoDestinatario dd WHERE dd.documento.idDocumento = :documentoId")
    List<DocumentoDestinatario> findByDocumentoId(@Param("documentoId") Integer documentoId);
    
    @Query("SELECT dd FROM DocumentoDestinatario dd WHERE dd.docente.idDocente = :docenteId AND dd.estado = :estado")
    List<DocumentoDestinatario> findByDocenteIdAndEstado(@Param("docenteId") Integer docenteId, 
                                                          @Param("estado") DocumentoDestinatario.EstadoDestinatario estado);
    
    @Query("SELECT dd FROM DocumentoDestinatario dd WHERE dd.documento.idDocumento = :documentoId AND dd.docente.idDocente = :docenteId")
    Optional<DocumentoDestinatario> findByDocumentoIdAndDocenteId(@Param("documentoId") Integer documentoId, 
                                                                    @Param("docenteId") Integer docenteId);
}

