package com.example.demo.entity;
import com.example.demo.enums.RoleUtilisateur;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "livreurs")
@DiscriminatorValue("LIVREUR")
@Getter
@Setter
@NoArgsConstructor
public class Livreur extends Utilisateur {

    private String vehicule;

    private String permisCategorie;

    @Column(nullable = false)
    private Boolean disponible = true;

    private String positionActuelle;

    private Float noteMoyenne;

    @JsonIgnore
    @OneToMany(mappedBy = "livreur", cascade = CascadeType.ALL)
    private List<Mission> missions = new ArrayList<>();

    public Livreur(String nom, String prenom, String email, String motDePasse,
                   String telephone, String vehicule, String permisCategorie) {
        super(nom, prenom, email, motDePasse, telephone, RoleUtilisateur.LIVREUR);
        this.vehicule = vehicule;
        this.permisCategorie = permisCategorie;
        this.disponible = true;
    }

    @PrePersist
    public void prePersist() {
        if (missions == null) missions = new ArrayList<>();
        if (disponible == null) disponible = true;
    }
}