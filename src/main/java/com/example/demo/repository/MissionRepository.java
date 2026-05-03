package com.example.demo.repository;
import com.example.demo.entity.Mission;
import com.example.demo.enums.StatutMission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
@Repository
public interface MissionRepository extends JpaRepository<Mission, Long> {
    List<Mission> findByStatut(StatutMission statut);

    List<Mission> findByAssociationId(Long associationId);

    List<Mission> findByType(String type);

    List<Mission> findByLieuContainingIgnoreCase(String lieu);

    // Missions ouvertes qui ont encore des places disponibles
    @Query("""
        SELECT m FROM Mission m
        WHERE m.statut = 'OUVERTE'
        AND (SELECT COUNT(a) FROM AffectationMission a WHERE a.mission = m AND a.statut = 'ACCEPTEE') < m.nbBenevoles
        """)
    List<Mission> findMissionsDisponibles();

    // Missions d'un bénévole
    @Query("SELECT m FROM Mission m JOIN m.affectations a WHERE a.benevole.id = :benevoleId")
    List<Mission> findByBenevoleId(@Param("benevoleId") Long benevoleId);

    // Missions qui débutent entre deux dates
    List<Mission> findByDateDebutBetween(LocalDateTime debut, LocalDateTime fin);
}

