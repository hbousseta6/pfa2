package com.example.demo.repository;
import com.example.demo.entity.Beneficiaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BeneficiaireRepository extends JpaRepository<Beneficiaire, Long> {

    Optional<Beneficiaire> findByEmail(String email);

    List<Beneficiaire> findByStatut(String statut);

    List<Beneficiaire> findBySituationSociale(String situationSociale);

    // Bénéficiaires triés par score de priorité décroissant
    List<Beneficiaire> findAllByOrderByScorePrioriteDesc();

    @Query("SELECT b FROM Beneficiaire b WHERE b.tailleFamille >= :taille")
    List<Beneficiaire> findByTailleFamilleGreaterThanEqual(@Param("taille") Integer taille);
}

