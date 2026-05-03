package com.example.demo.repository;

import com.example.demo.entity.Donateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DonateurRepository extends JpaRepository<Donateur, Long> {

    Optional<Donateur> findByEmail(String email);

    List<Donateur> findBySiretNotNull();

    // Donateurs avec au moins un don publié
    @Query("SELECT DISTINCT d FROM Donateur d JOIN d.dons don WHERE don.statut = 'PUBLIE'")
    List<Donateur> findDonateursAvecDonsPublies();
}

