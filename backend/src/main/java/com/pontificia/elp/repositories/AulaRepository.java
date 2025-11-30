package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Aula;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AulaRepository extends JpaRepository<Aula, Integer> {
    Optional<Aula> findByNombreAula(String nombreAula);
}








