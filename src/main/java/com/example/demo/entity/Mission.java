package com.example.demo.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.example.demo.enums.StatutMission;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "missions")
public class Mission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type;
    private String description;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String lieu;
    private Integer nbBenevoles;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "don_id")
    private Don don;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "livreur_id")
    private Livreur livreur;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "association_id")
    private Association1 association;

    @Enumerated(EnumType.STRING)
    private StatutMission statut;

    private LocalDateTime datePlanification;
    private LocalDateTime dateCollecte;
    private LocalDateTime dateLivraison;

    public Mission() {
    }

    public Long getId() {
        return id;
    }

    public String getType() {
        return type;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getDateDebut() {
        return dateDebut;
    }

    public LocalDate getDateFin() {
        return dateFin;
    }

    public String getLieu() {
        return lieu;
    }

    public Integer getNbBenevoles() {
        return nbBenevoles;
    }

    public Don getDon() {
        return don;
    }

    public Livreur getLivreur() {
        return livreur;
    }

    public Association1 getAssociation() {
        return association;
    }

    public StatutMission getStatut() {
        return statut;
    }

    public LocalDateTime getDatePlanification() {
        return datePlanification;
    }

    public LocalDateTime getDateCollecte() {
        return dateCollecte;
    }

    public LocalDateTime getDateLivraison() {
        return dateLivraison;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setType(String type) {
        this.type = type;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setDateDebut(LocalDate dateDebut) {
        this.dateDebut = dateDebut;
    }

    public void setDateFin(LocalDate dateFin) {
        this.dateFin = dateFin;
    }

    public void setLieu(String lieu) {
        this.lieu = lieu;
    }

    public void setNbBenevoles(Integer nbBenevoles) {
        this.nbBenevoles = nbBenevoles;
    }

    public void setDon(Don don) {
        this.don = don;
    }

    public void setLivreur(Livreur livreur) {
        this.livreur = livreur;
    }

    public void setAssociation(Association1 association) {
        this.association = association;
    }

    public void setStatut(StatutMission statut) {
        this.statut = statut;
    }

    public void setDatePlanification(LocalDateTime datePlanification) {
        this.datePlanification = datePlanification;
    }

    public void setDateCollecte(LocalDateTime dateCollecte) {
        this.dateCollecte = dateCollecte;
    }

    public void setDateLivraison(LocalDateTime dateLivraison) {
        this.dateLivraison = dateLivraison;
    }
}