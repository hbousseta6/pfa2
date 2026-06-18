package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDateTime;

@Entity
@Table(name = "collectes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Collecte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime datePlanifiee;

    private LocalDateTime dateReelle;

    @Column(nullable = false)
    private String statut;  // Changé de Enum à String

    @Column(columnDefinition = "TEXT")
    private String itineraire;

    private Float distanceKm;

    private String moyenTransportRequis;
    
    @Builder.Default
    private Boolean qrCodeDonateurScanne = false;
    
    @Builder.Default
    private Boolean qrCodeFournisseurScanne = false;
    
    @Builder.Default
    private Boolean dlcValidees = false;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "don_id", unique = true)
    private Don don;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "livreur_id")
    private Livreur livreur;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "association_id")
    private Association1 association;

    // Constantes pour les statuts
    public static final String PLANIFIEE = "PLANIFIEE";
    public static final String EN_COURS = "EN_COURS";
    public static final String TERMINEE = "TERMINEE";
    public static final String ANNULEE = "ANNULEE";

    // Constructeur personnalisé
    public Collecte(LocalDateTime datePlanifiee, Don don, Livreur livreur) {
        this.datePlanifiee = datePlanifiee;
        this.don = don;
        this.livreur = livreur;
        this.statut = PLANIFIEE;
    }

    @PrePersist
    protected void onCreate() {
        if (statut == null) {
            statut = PLANIFIEE;
        }
    }

    // Méthodes utilitaires
    public void demarrer() {
        this.statut = EN_COURS;
        this.dateReelle = LocalDateTime.now();
    }

    public void terminer() {
        this.statut = TERMINEE;
    }

    public void annuler() {
        this.statut = ANNULEE;
    }

    public boolean estPlanifiee() {
        return PLANIFIEE.equals(this.statut);
    }

    public boolean estEnCours() {
        return EN_COURS.equals(this.statut);
    }

    public boolean estTerminee() {
        return TERMINEE.equals(this.statut);
    }
}