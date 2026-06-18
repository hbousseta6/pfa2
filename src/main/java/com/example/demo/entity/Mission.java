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
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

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

    private String adresseDepart;
    private String adresseArrivee;
    private Double distanceKm;
    private Double dureeEstimeeMinutes;
    private Double latitudeDepart;
    private Double longitudeDepart;
    private Double latitudeArrivee;
    private Double longitudeArrivee;
    private String priorite = "MOYENNE";
    private Boolean itineraireCalcule = true;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "don_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "stock"})
    private Don don;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "demande_don_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private DemandeDon demandeDon;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "livreur_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "missions"})
    private Livreur livreur;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "association_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "missions"})
    private Association1 association;

    @Enumerated(EnumType.STRING)
    private StatutMission statut;

    private LocalDateTime datePlanification;
    private LocalDateTime dateCollecte;
    private LocalDateTime dateLivraison;

    public String getAdresseDepart() { return adresseDepart; }
    public void setAdresseDepart(String adresseDepart) { this.adresseDepart = adresseDepart; }

    public String getAdresseArrivee() { return adresseArrivee; }
    public void setAdresseArrivee(String adresseArrivee) { this.adresseArrivee = adresseArrivee; }

    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }

    public Double getDureeEstimeeMinutes() { return dureeEstimeeMinutes; }
    public void setDureeEstimeeMinutes(Double dureeEstimeeMinutes) { this.dureeEstimeeMinutes = dureeEstimeeMinutes; }

    public Double getLatitudeDepart() { return latitudeDepart; }
    public void setLatitudeDepart(Double latitudeDepart) { this.latitudeDepart = latitudeDepart; }

    public Double getLongitudeDepart() { return longitudeDepart; }
    public void setLongitudeDepart(Double longitudeDepart) { this.longitudeDepart = longitudeDepart; }

    public Double getLatitudeArrivee() { return latitudeArrivee; }
    public void setLatitudeArrivee(Double latitudeArrivee) { this.latitudeArrivee = latitudeArrivee; }

    public Double getLongitudeArrivee() { return longitudeArrivee; }
    public void setLongitudeArrivee(Double longitudeArrivee) { this.longitudeArrivee = longitudeArrivee; }

    public String getPriorite() { return priorite; }
    public void setPriorite(String priorite) { this.priorite = priorite; }

    public Boolean getItineraireCalcule() { return itineraireCalcule; }
    public void setItineraireCalcule(Boolean itineraireCalcule) { this.itineraireCalcule = itineraireCalcule; }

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

    public DemandeDon getDemandeDon() {
        return demandeDon;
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

    public void setDemandeDon(DemandeDon demandeDon) {
        this.demandeDon = demandeDon;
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

    private String incidentNotes;

    public String getIncidentNotes() {
        return incidentNotes;
    }

    public void setIncidentNotes(String incidentNotes) {
        this.incidentNotes = incidentNotes;
    }
}