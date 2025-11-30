package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Periodo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PeriodoRepository extends JpaRepository<Periodo, Integer> {
    Optional<Periodo> findByNombre(String nombre);
    Optional<Periodo> findByEstado(Periodo.EstadoPeriodo estado);
}








