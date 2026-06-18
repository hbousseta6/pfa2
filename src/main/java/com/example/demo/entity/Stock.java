package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "stocks")
public class Stock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String categorie;
    private Float quantite;
    private String conditionConservation;
    private Float temperatureRequise;
    private LocalDateTime dateMiseAJour;
    private Integer seuilMinimum;
    private java.time.LocalDate dateExpiration;

    private Float quantiteReservee = 0.0f;

    @Enumerated(EnumType.STRING)
    private com.example.demo.enums.StatutStock statut = com.example.demo.enums.StatutStock.DISPONIBLE;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fournisseur_id")
    private FournisseurStockage fournisseur;

    @JsonIgnore
    @OneToMany(mappedBy = "stock", cascade = CascadeType.ALL)
    private List<Don> dons = new ArrayList<>();

    public Float getQuantiteReservee() { 
        return quantiteReservee != null ? quantiteReservee : 0.0f; 
    }
    public void setQuantiteReservee(Float quantiteReservee) { this.quantiteReservee = quantiteReservee; }

    public com.example.demo.enums.StatutStock getStatut() { return statut; }
    public void setStatut(com.example.demo.enums.StatutStock statut) { this.statut = statut; }

    public Float getQuantiteDisponible() {
        if (quantite == null) return 0.0f;
        float reserved = quantiteReservee != null ? quantiteReservee : 0.0f;
        return Math.max(0.0f, quantite - reserved);
    }
//@OneToMany(mappedBy = "stock")
//private List<Don> dons;
    public Stock() {}

    public Stock(String categorie, Float quantite, String conditionConservation, 
                 Float temperatureRequise, Integer seuilMinimum, FournisseurStockage fournisseur) {
        this.categorie = categorie;
        this.quantite = quantite;
        this.conditionConservation = conditionConservation;
        this.temperatureRequise = temperatureRequise;
        this.seuilMinimum = seuilMinimum != null ? seuilMinimum : 0;
        this.fournisseur = fournisseur;
        this.dateMiseAJour = LocalDateTime.now();
    }

    // Getters
    public Long getId() { return id; }
    public String getCategorie() { return categorie; }
    public Float getQuantite() { return quantite; }
    public String getConditionConservation() { return conditionConservation; }
    public Float getTemperatureRequise() { return temperatureRequise; }
    public LocalDateTime getDateMiseAJour() { return dateMiseAJour; }
    public Integer getSeuilMinimum() { return seuilMinimum; }
    public java.time.LocalDate getDateExpiration() { return dateExpiration; }
    public FournisseurStockage getFournisseur() { return fournisseur; }
    public List<Don> getDons() { return dons; }

    // Setters
    public void setId(Long id) { this.id = id; }
    public void setCategorie(String categorie) { this.categorie = categorie; }
    public void setQuantite(Float quantite) { this.quantite = quantite; }
    public void setConditionConservation(String conditionConservation) { this.conditionConservation = conditionConservation; }
    public void setTemperatureRequise(Float temperatureRequise) { this.temperatureRequise = temperatureRequise; }
    public void setDateMiseAJour(LocalDateTime dateMiseAJour) { this.dateMiseAJour = dateMiseAJour; }
    public void setSeuilMinimum(Integer seuilMinimum) { this.seuilMinimum = seuilMinimum; }
    public void setDateExpiration(java.time.LocalDate dateExpiration) { this.dateExpiration = dateExpiration; }
    public void setFournisseur(FournisseurStockage fournisseur) { this.fournisseur = fournisseur; }
    public void setDons(List<Don> dons) { this.dons = dons; }

    @PrePersist
    public void prePersist() {
        if (dateMiseAJour == null) dateMiseAJour = LocalDateTime.now();
        if (seuilMinimum == null) seuilMinimum = 0;
        if (dons == null) dons = new ArrayList<>();
        if (quantiteReservee == null) quantiteReservee = 0.0f;
    }

    @PreUpdate
    public void preUpdate() {
        this.dateMiseAJour = LocalDateTime.now();
    }
}