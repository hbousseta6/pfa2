package com.example.demo.repository;
import com.example.demo.entity.Collecte;
import com.example.demo.enums.StatutCollecte;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CollecteRepository extends JpaRepository<Collecte, Long> {

    List<Collecte> findByStatut(StatutCollecte statut);

    List<Collecte> findByLivreurId(Long livreurId);

    List<Collecte> findByAssociationId(Long associationId);

    Optional<Collecte> findByDonId(Long donId);

    // Collectes planifiées entre deux dates
    List<Collecte> findByDatePlanifieeBetween(LocalDateTime debut, LocalDateTime fin);

    // Collectes en cours pour un livreur
    @Query("SELECT c FROM Collecte c WHERE c.livreur.id = :livreurId AND c.statut = 'EN_COURS'")
    List<Collecte> findCollectesEnCoursPourLivreur(@Param("livreurId") Long livreurId);

    // Collectes planifiées aujourd'hui
    @Query("SELECT c FROM Collecte c WHERE DATE(c.datePlanifiee) = CURRENT_DATE AND c.statut = 'PLANIFIEE'")
    List<Collecte> findCollectesDuJour();
}

