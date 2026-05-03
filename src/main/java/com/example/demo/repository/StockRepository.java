package com.example.demo.repository;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.example.demo.entity.Stock;
@Repository
public interface StockRepository extends JpaRepository<Stock, Long> {
    List<Stock> findByCategorie(String categorie);
    List<Stock> findByFournisseurId(Long fournisseurId);
    // Stocks en dessous du seuil minimum (alerte)
    @Query("SELECT s FROM Stock s WHERE s.quantite <= s.seuilMinimum")
    List<Stock> findStocksEnAlerte();
    // Stock total par catégorie
    @Query("SELECT s.categorie, SUM(s.quantite) FROM Stock s GROUP BY s.categorie")
    List<Object[]> sumQuantiteParCategorie();
    // Stocks nécessitant une température particulière
    @Query("SELECT s FROM Stock s WHERE s.temperatureRequise IS NOT NULL AND s.temperatureRequise BETWEEN :min AND :max")
    List<Stock> findByTemperatureRequise(@Param("min") Float min, @Param("max") Float max);
}