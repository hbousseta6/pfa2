package com.example.demo.repository;
import com.example.demo.entity.AlerteIA;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AlerteIARepository extends JpaRepository<AlerteIA, Long> {

    List<AlerteIA> findByEstTraitee(Boolean estTraitee);

    List<AlerteIA> findByType(String type);

    Optional<AlerteIA> findByDonId(Long donId);

    // Alertes avec un score d'anomalie élevé
    @Query("SELECT a FROM AlerteIA a WHERE a.scoreAnomalie >= :seuil ORDER BY a.scoreAnomalie DESC")
    List<AlerteIA> findAlertesCritiques(@Param("seuil") Float seuil);

    // Alertes non traitées triées par score décroissant
    List<AlerteIA> findByEstTraiteeFalseOrderByScoreAnomalieDesc();
}
