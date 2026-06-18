package com.example.demo.entity;
import com.example.demo.enums.RoleUtilisateur;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "associations")
@DiscriminatorValue("ASSOCIATION")
@Getter
@Setter
@Data
@NoArgsConstructor
public class Association1 extends Utilisateur {

    @Column(nullable = false)
    private String nomAssociation;

    @Column(unique = true)
    private String numeroAgrement;

    private String zoneGeographique;
    private String Adresse;

    @JsonIgnore
    @OneToMany(mappedBy = "association", cascade = CascadeType.ALL)
    private List<Mission> missions = new ArrayList<>();

    // Constructeur avec paramètres
    public Association1(String nom, String prenom, String email, String motDePasse,
                       String telephone, String nomAssociation, String numeroAgrement, 
                       String zoneGeographique) {
        super(nom, prenom, email, motDePasse, telephone, RoleUtilisateur.ASSOCIATION);  // ← CORRIGÉ
        this.nomAssociation = nomAssociation;
        this.numeroAgrement = numeroAgrement;
        this.zoneGeographique = zoneGeographique;
        this.missions = new ArrayList<>();
    }

    // Getters et Setters spécifiques
    public String getNomAssociation() { return nomAssociation; }
    public void setNomAssociation(String nomAssociation) { this.nomAssociation = nomAssociation; }
    
    public String getNumeroAgrement() { return numeroAgrement; }
    public void setNumeroAgrement(String numeroAgrement) { this.numeroAgrement = numeroAgrement; }
    
    public String getZoneGeographique() { return zoneGeographique; }
    public void setZoneGeographique(String zoneGeographique) { this.zoneGeographique = zoneGeographique; }
    
    public List<Mission> getMissions() { return missions; }
    public void setMissions(List<Mission> missions) { this.missions = missions; }
}