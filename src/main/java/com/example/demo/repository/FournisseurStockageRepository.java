package com.example.demo.repository;

import com.example.demo.entity.FournisseurStockage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface FournisseurStockageRepository extends JpaRepository<FournisseurStockage, Long> {

    Optional<FournisseurStockage> findByEmail(String email);

    Optional<FournisseurStockage> findByNomEntrepot(String nomEntrepot);

    // Fournisseurs ayant encore de la capacité disponible
    @Query("SELECT f FROM FournisseurStockage f WHERE f.capaciteDisponible > 0")
    List<FournisseurStockage> findFournisseursAvecCapacite();
}

