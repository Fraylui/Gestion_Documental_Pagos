package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Carrera;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CarreraRepository extends JpaRepository<Carrera, Integer> {
    Optional<Carrera> findByCodigo(String codigo);
}








