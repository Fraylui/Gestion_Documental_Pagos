package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Ciclo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CicloRepository extends JpaRepository<Ciclo, Integer> {
    
    @Query("SELECT c FROM Ciclo c WHERE c.carrera.idCarrera = :carreraId ORDER BY c.orden ASC")
    List<Ciclo> findByCarreraId(@Param("carreraId") Integer carreraId);
    
    @Query("SELECT c FROM Ciclo c WHERE c.nombre = :nombre AND c.carrera.idCarrera = :carreraId")
    Optional<Ciclo> findByNombreAndCarreraId(@Param("nombre") String nombre, @Param("carreraId") Integer carreraId);
}

