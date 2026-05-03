package com.example.demo.repository;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Distribution;
import com.example.demo.enums.StatutDistribution;

@Repository
public interface DistributionRepository extends JpaRepository<Distribution, Long> {

    List<Distribution> findByStatut(StatutDistribution statut);

    List<Distribution> findByAssociationId(Long associationId);

    List<Distribution> findByDateBetween(LocalDateTime debut, LocalDateTime fin);

    // Total des quantités distribuées par association
    @Query("SELECT SUM(d.quantiteDistribuee) FROM Distribution d WHERE d.association.id = :assocId AND d.statut = 'EFFECTUEE'")
    Float sumQuantiteDistribueeByAssociation(@Param("assocId") Long associationId);

    // Distributions incluant un bénéficiaire
    @Query("SELECT d FROM Distribution d JOIN d.beneficiaires b WHERE b.id = :benefId")
    List<Distribution> findByBeneficiaireId(@Param("benefId") Long beneficiaireId);
}

