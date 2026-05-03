package com.example.demo.repository;
import com.example.demo.entity.Benevole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BenevoleRepository extends JpaRepository<Benevole, Long> {

    Optional<Benevole> findByEmail(String email);

    List<Benevole> findByDisponibilite(String disponibilite);

    // Bénévoles ayant une compétence donnée
    @Query("SELECT b FROM Benevole b JOIN b.competences c WHERE c = :competence")
    List<Benevole> findByCompetence(@Param("competence") String competence);

    // Bénévoles triés par nombre de missions effectuées
    List<Benevole> findAllByOrderByNbMissionsEffectueesDesc();
}

