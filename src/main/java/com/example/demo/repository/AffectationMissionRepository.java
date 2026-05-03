package com.example.demo.repository;
import com.example.demo.entity.AffectationMission;
import com.example.demo.enums.StatutAffectation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AffectationMissionRepository extends JpaRepository<AffectationMission, Long> {

    List<AffectationMission> findByBenevoleId(Long benevoleId);

    List<AffectationMission> findByMissionId(Long missionId);

    List<AffectationMission> findByStatut(StatutAffectation statut);

    Optional<AffectationMission> findByBenevoleIdAndMissionId(Long benevoleId, Long missionId);

    boolean existsByBenevoleIdAndMissionId(Long benevoleId, Long missionId);

    // Nombre de bénévoles acceptés pour une mission
    @Query("SELECT COUNT(a) FROM AffectationMission a WHERE a.mission.id = :missionId AND a.statut = 'ACCEPTEE'")
    long countAccepteesByMissionId(@Param("missionId") Long missionId);

    // Affectations d'un bénévole en cours
    @Query("SELECT a FROM AffectationMission a WHERE a.benevole.id = :benevoleId AND a.statut IN ('EN_ATTENTE', 'ACCEPTEE')")
    List<AffectationMission> findAffectationsActivesParBenevole(@Param("benevoleId") Long benevoleId);
}

