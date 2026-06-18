package com.example.demo.entity;
import com.example.demo.enums.RoleUtilisateur;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "fournisseurs_stockage")
public class FournisseurStockage extends Utilisateur {

    private String nomEntrepot;
    private Float capaciteTotale;
    private Float capaciteDisponible;
    private String adresseEntrepot;

    @JsonIgnore
    @OneToMany(mappedBy = "fournisseur", cascade = CascadeType.ALL)
    private List<Stock> stocks = new ArrayList<>();

    public FournisseurStockage() {
        super();
    }

    public FournisseurStockage(String nom, String prenom, String email, String motDePasse,
                               String telephone, String nomEntrepot, Float capaciteTotale, 
                               String adresseEntrepot) {
        super(nom, prenom, email, motDePasse, telephone, RoleUtilisateur.FOURNISSEUR_STOCKAGE);
        this.nomEntrepot = nomEntrepot;
        this.capaciteTotale = capaciteTotale;
        this.capaciteDisponible = capaciteTotale;
        this.adresseEntrepot = adresseEntrepot;
        this.stocks = new ArrayList<>();
    }

    // Getters et Setters
    public String getNomEntrepot() { return nomEntrepot; }
    public void setNomEntrepot(String nomEntrepot) { this.nomEntrepot = nomEntrepot; }
    
    public Float getCapaciteTotale() { return capaciteTotale; }
    public void setCapaciteTotale(Float capaciteTotale) { this.capaciteTotale = capaciteTotale; }
    
    public Float getCapaciteDisponible() { return capaciteDisponible; }
    public void setCapaciteDisponible(Float capaciteDisponible) { this.capaciteDisponible = capaciteDisponible; }
    
    public String getAdresseEntrepot() { return adresseEntrepot; }
    public void setAdresseEntrepot(String adresseEntrepot) { this.adresseEntrepot = adresseEntrepot; }
    
    public List<Stock> getStocks() { return stocks; }
    public void setStocks(List<Stock> stocks) { this.stocks = stocks; }
    
    public boolean aDeLEspaceDisponible() {
        return capaciteDisponible != null && capaciteDisponible > 0;
    }
    
    public void ajouterStock(Stock stock) {
        if (stocks == null) stocks = new ArrayList<>();
        stocks.add(stock);
        stock.setFournisseur(this);
        if (capaciteDisponible != null && stock.getQuantite() != null) {
            capaciteDisponible -= stock.getQuantite();
        }
    }
    
    public void supprimerStock(Stock stock) {
        if (stocks != null) {
            stocks.remove(stock);
            stock.setFournisseur(null);
            if (capaciteDisponible != null && stock.getQuantite() != null) {
                capaciteDisponible += stock.getQuantite();
            }
        }
    }
    
    public Float getTauxOccupation() {
        if (capaciteTotale != null && capaciteTotale > 0 && capaciteDisponible != null) {
            return ((capaciteTotale - capaciteDisponible) / capaciteTotale) * 100;
        }
        return 0f;
    }
}