package com.pontificia.elp.repositories;

import com.pontificia.elp.entities.Curso;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CursoRepository extends JpaRepository<Curso, Integer> {
    Optional<Curso> findByCodigoCurso(String codigoCurso);
    
    @Query("SELECT c FROM Curso c WHERE c.carrera.idCarrera = :carreraId")
    List<Curso> findByCarreraId(@Param("carreraId") Integer carreraId);
}

