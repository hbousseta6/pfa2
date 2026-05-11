package com.example.demo.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Mission;
import com.example.demo.enums.StatutMission;

@Repository
public interface MissionRepository extends JpaRepository<Mission, Long> {

    List<Mission> findByStatut(StatutMission statut);

    List<Mission> findByLivreurId(Long livreurId);

    List<Mission> findByAssociationId(Long associationId);

    List<Mission> findByDonId(Long donId);

    List<Mission> findByType(String type);

    List<Mission> findByLieu(String lieu);

    List<Mission> findByDateDebutBetween(LocalDate debut, LocalDate fin);
}