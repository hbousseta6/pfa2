package com.example.demo.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "demandes_don")
@Getter
@Setter
@NoArgsConstructor
public class DemandeDon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titre;
    private String description;
    private String categorie;
    private Double quantite;
    private String unite;
    private String adresseLivraison;
    private String statut = "EN_ATTENTE"; // EN_ATTENTE, ACCEPTEE, REFUSEE
    private LocalDateTime dateDemande = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "beneficiaire_id")
    private Utilisateur beneficiaire;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "don_id")
    private Don don; // Optionnel : si la demande concerne un don spécifique

    public DemandeDon(String titre, String description, String categorie, Double quantite, String unite, String adresseLivraison, Utilisateur beneficiaire) {
        this.titre = titre;
        this.description = description;
        this.categorie = categorie;
        this.quantite = quantite;
        this.unite = unite;
        this.adresseLivraison = adresseLivraison;
        this.beneficiaire = beneficiaire;
        this.statut = "EN_ATTENTE";
        this.dateDemande = LocalDateTime.now();
    }
}
