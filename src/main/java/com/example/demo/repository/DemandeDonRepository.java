package com.example.demo.repository;

import com.example.demo.entity.DemandeDon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DemandeDonRepository extends JpaRepository<DemandeDon, Long> {
    List<DemandeDon> findByBeneficiaireId(Long beneficiaireId);
    List<DemandeDon> findByStatut(String statut);
}
