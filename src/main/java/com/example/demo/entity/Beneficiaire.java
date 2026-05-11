package com.example.demo.entity;
import java.util.ArrayList;
import java.util.List;

import com.example.demo.enums.RoleUtilisateur;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "beneficiaires")
@DiscriminatorValue("BENEFICIAIRE")
@Getter
@Setter
@NoArgsConstructor
public class Beneficiaire extends Utilisateur {

    private String situationSociale;

    private Integer tailleFamille;

    private Integer scorePriorite;
    private String Adresse;

    @Column(nullable = false)
    private String statut = "ACTIF";

    // CORRIGE mappedBy
    @JsonIgnore
    @ManyToMany(mappedBy = "beneficiaires")
    private List<Distribution> distributions = new ArrayList<>();

    public Beneficiaire(String nom, String prenom, String email, String motDePasse,
                        String telephone, String situationSociale, Integer tailleFamille) {
        super(nom, prenom, email, motDePasse, telephone, RoleUtilisateur.BENEFICIAIRE);
        this.situationSociale = situationSociale;
        this.tailleFamille = tailleFamille;
        this.distributions = new ArrayList<>();
    }

    // Getters et Setters spécifiques
    public String getSituationSociale() { return situationSociale; }
    public void setSituationSociale(String situationSociale) { this.situationSociale = situationSociale; }
    
    public Integer getTailleFamille() { return tailleFamille; }
    public void setTailleFamille(Integer tailleFamille) { this.tailleFamille = tailleFamille; }
    
    public Integer getScorePriorite() { return scorePriorite; }
    public void setScorePriorite(Integer scorePriorite) { this.scorePriorite = scorePriorite; }
    
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    
    public List<Distribution> getDistributions() { return distributions; }
    public void setDistributions(List<Distribution> distributions) { this.distributions = distributions; }
}