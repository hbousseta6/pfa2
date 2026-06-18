package com.example.demo.entity;
import java.util.ArrayList;
import java.util.List;

import com.example.demo.enums.RoleUtilisateur;

import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "benevoles")
@DiscriminatorValue("BENEVOLE")
@Getter
@Setter
@NoArgsConstructor
public class Benevole extends Utilisateur {

    private String disponibilite;

    @ElementCollection(fetch = jakarta.persistence.FetchType.EAGER)
    @CollectionTable(name = "benevole_competences", joinColumns = @JoinColumn(name = "benevole_id"))
    @Column(name = "competence")
    private List<String> competences = new ArrayList<>();

    @Column(nullable = false)
    private Integer nbMissionsEffectuees = 0;

    @JsonIgnore
    @OneToMany(mappedBy = "benevole", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<AffectationMission> affectations = new ArrayList<>();

    // Constructeur avec paramètres
    public Benevole(String nom, String prenom, String email, String motDePasse,
                    String telephone, String disponibilite) {
        super(nom, prenom, email, motDePasse, telephone, RoleUtilisateur.BENEVOLE);
        this.disponibilite = disponibilite;
        this.competences = new ArrayList<>();
        this.nbMissionsEffectuees = 0;
        this.affectations = new ArrayList<>();
    }

    // Getters et Setters spécifiques
    public String getDisponibilite() { return disponibilite; }
    public void setDisponibilite(String disponibilite) { this.disponibilite = disponibilite; }
    
    public List<String> getCompetences() { return competences; }
    public void setCompetences(List<String> competences) { this.competences = competences; }
    
    public Integer getNbMissionsEffectuees() { return nbMissionsEffectuees; }
    public void setNbMissionsEffectuees(Integer nbMissionsEffectuees) { this.nbMissionsEffectuees = nbMissionsEffectuees; }
    
    public List<AffectationMission> getAffectations() { return affectations; }
    public void setAffectations(List<AffectationMission> affectations) { this.affectations = affectations; }
    
    // Méthodes utilitaires
    public void incrementerMissionsEffectuees() {
        if (nbMissionsEffectuees == null) nbMissionsEffectuees = 0;
        nbMissionsEffectuees++;
    }
}