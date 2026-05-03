package com.example.demo.repository;
import com.example.demo.entity.Livreur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface LivreurRepository extends JpaRepository<Livreur, Long> {
    Optional<Livreur> findByEmail(String email);
    List<Livreur> findByDisponible(Boolean disponible);
    List<Livreur> findByVehicule(String vehicule);
    // Livreurs disponibles triés par note décroissante
    @Query("SELECT l FROM Livreur l WHERE l.disponible = true ORDER BY l.noteMoyenne DESC NULLS LAST")
    List<Livreur> findLivreursDisponiblesParNote();
}

