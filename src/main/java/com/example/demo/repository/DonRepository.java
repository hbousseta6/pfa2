package com.example.demo.repository;

import com.example.demo.entity.Don;
import com.example.demo.enums.StatutDon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DonRepository extends JpaRepository<Don, Long> {

    List<Don> findByStatut(StatutDon statut);

    List<Don> findByCategorie(String categorie);

    List<Don> findByDonateurId(Long donateurId);

    List<Don> findByStatutOrderByDatePublicationDesc(StatutDon statut);

    // Dons qui expirent avant une date donnée
    List<Don> findByDateExpirationBeforeAndStatutNot(LocalDate date, StatutDon statut);

    // Recherche par localisation (ville / région)
    List<Don> findByLocalisationContainingIgnoreCase(String localisation);

    // Dons proches géographiquement (dans un rayon en degrés)
    @Query("""
        SELECT d FROM Don d
        WHERE d.statut = 'PUBLIE'
        AND (6371 * acos(
            cos(radians(:lat)) * cos(radians(d.latitude)) *
            cos(radians(d.longitude) - radians(:lng)) +
            sin(radians(:lat)) * sin(radians(d.latitude))
        )) < :rayon
        """)
    List<Don> findDonsProches(
        @Param("lat") Double latitude,
        @Param("lng") Double longitude,
        @Param("rayon") Double rayonKm
    );

    // Nombre de dons par statut
    @Query("SELECT d.statut, COUNT(d) FROM Don d GROUP BY d.statut")
    List<Object[]> countByStatut();

    // Dons publiés non encore collectés
    @Query("SELECT d FROM Don d WHERE d.statut = 'PUBLIE' AND d.collecte IS NULL")
    List<Don> findDonsPubliesNonCollectes();
}

