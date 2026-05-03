package com.example.demo.entity;
import com.example.demo.enums.RoleUtilisateur;
import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;
@Entity
@Getter
@Setter
@Data
@Table(name = "administrateurs")
public class Administrateur1 extends Utilisateur {
    private String niveauAcces = "STANDARD";
    public Administrateur1() {
        super();
    }
    public Administrateur1(String nom, String prenom, String email, String motDePasse,
                          String telephone, String niveauAcces) {
        super(nom, prenom, email, motDePasse, telephone,RoleUtilisateur.ADMINISTRATEUR);
        this.niveauAcces = niveauAcces;
    }
    public String getNiveauAcces() { 
        return niveauAcces; 
    }

    public void setNiveauAcces(String niveauAcces) { 
        this.niveauAcces = niveauAcces; 
    }
}