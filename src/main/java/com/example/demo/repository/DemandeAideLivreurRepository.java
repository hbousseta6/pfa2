package com.example.demo.repository;

import com.example.demo.entity.DemandeAideLivreur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DemandeAideLivreurRepository extends JpaRepository<DemandeAideLivreur, Long> {

    List<DemandeAideLivreur> findByStatutAndLivreurVille(String statut, String ville);

    List<DemandeAideLivreur> findByBenevoleId(Long benevoleId);

    List<DemandeAideLivreur> findByLivreurId(Long livreurId);
}
