package com.example.demo.entity;
import java.util.ArrayList;
import java.util.List;

import com.example.demo.enums.RoleUtilisateur;

import jakarta.persistence.CascadeType;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "donateurs")
@DiscriminatorValue("DONATEUR")
@Getter
@Setter
@NoArgsConstructor
public class Donateur extends Utilisateur {

    private String typeOrganisation;

    private String siret;
    private String adresse;

    @JsonIgnore
    @OneToMany(mappedBy = "donateur", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Don> dons = new ArrayList<>();

    public Donateur(String nom, String prenom, String email, String motDePasse,
                    String telephone, String typeOrganisation, String siret) {
        super(nom, prenom, email, motDePasse, telephone, RoleUtilisateur.DONATEUR);
        this.typeOrganisation = typeOrganisation;
        this.siret = siret;
    }

    @PrePersist
    public void prePersist() {
        if (dons == null) dons = new ArrayList<>();
    }
}