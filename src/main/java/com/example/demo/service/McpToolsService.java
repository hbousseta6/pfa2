package com.example.demo.service;

import com.example.demo.entity.*;
import com.example.demo.enums.StatutDon;
import com.example.demo.enums.StatutMission;
import com.example.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class McpToolsService {

    private final DonRepository donRepository;
    private final StockRepository stockRepository;
    private final LivreurRepository livreurRepository;
    private final CollecteRepository collecteRepository;
    private final MissionRepository missionRepository;
    private final AlerteIARepository alerteIARepository;
    private final GoogleMapsService googleMapsService;
    private final UtilisateurRepository utilisateurRepository;
    private final DemandeDonRepository demandeDonRepository;
    private final FournisseurStockageRepository fournisseurStockageRepository;
    private final AffectationMissionRepository affectationMissionRepository;
    private final DonService donService;
    private final MissionService missionService;
    private final DemandeDonService demandeDonService;
    private final StockService stockService;

    /**
     * Outil 1 : Analyser la cohérence et le risque d'un don.
     */
    @Transactional
    public Map<String, Object> analyzeDonation(Long donId) {
        Don don = donRepository.findById(donId)
                .orElseThrow(() -> new IllegalArgumentException("Don introuvable avec l'id : " + donId));

        Map<String, Object> report = new HashMap<>();
        report.put("donId", donId);
        report.put("titre", don.getTitre());
        report.put("quantite", don.getQuantite());
        report.put("unite", don.getUnite());

        List<String> warnings = new ArrayList<>();
        float scoreAnomalie = 0.0f;

        // 1. Vérification Expiration
        if (don.getDateExpiration() != null) {
            long daysToExpiry = ChronoUnit.DAYS.between(LocalDate.now(), don.getDateExpiration());
            report.put("joursAvantExpiration", daysToExpiry);

            if (daysToExpiry < 0) {
                warnings.add("⛔ PRODUIT EXPIRÉ : Le don a expiré depuis " + Math.abs(daysToExpiry) + " jours.");
                scoreAnomalie += 0.9f;
            } else if (daysToExpiry == 0) {
                warnings.add("🚨 EXPIRATION AUJOURD'HUI : Ce don expire aujourd'hui même !");
                scoreAnomalie += 0.85f;
            } else if (daysToExpiry <= 2) {
                warnings.add("🔴 Expiration critique : Expire dans " + daysToExpiry + " jour(s). Action urgente requise.");
                scoreAnomalie += 0.7f;
            } else if (daysToExpiry <= 5) {
                warnings.add("⚠️ Expiration imminente : Expire dans " + daysToExpiry + " jours. Distribution prioritaire recommandée.");
                scoreAnomalie += 0.5f;
            }
        } else {
            warnings.add("Date d'expiration manquante.");
            scoreAnomalie += 0.2f;
        }

        // 2. Vérification Quantité
        if (don.getQuantite() != null && don.getQuantite() > 500) {
            warnings.add("Quantité exceptionnellement élevée (" + don.getQuantite() + " " + don.getUnite() + ").");
            scoreAnomalie += 0.3f;
        }

        // 3. Vérification Adresse
        String adresse = don.getAdresseCollecte();
        if (adresse == null || adresse.trim().isEmpty() || adresse.length() < 5) {
            warnings.add("Adresse de collecte potentiellement invalide ou trop courte.");
            scoreAnomalie += 0.4f;
        } else {
            double[] coords = googleMapsService.geocodeAddress(adresse);
            if (coords[0] == 48.8566 && coords[1] == 2.3522 && !adresse.toLowerCase().contains("paris")) {
                warnings.add("L'adresse n'a pas pu être géocodée de façon précise par Google Maps.");
                scoreAnomalie += 0.1f;
            } else {
                report.put("latitudeEstimee", coords[0]);
                report.put("longitudeEstimee", coords[1]);
            }
        }

        scoreAnomalie = Math.min(1.0f, scoreAnomalie);
        report.put("scoreAnomalie", scoreAnomalie);
        report.put("warnings", warnings);
        
        String decisionSuggeree = scoreAnomalie >= 0.7f ? "REFUSER" : "ACCEPTER";
        report.put("decisionSuggeree", decisionSuggeree);
        report.put("priorite", scoreAnomalie > 0.4f ? "HAUTE" : "NORMALE");

        // Sauvegarder l'analyse sous forme d'AlerteIA
        AlerteIA alerte = alerteIARepository.findByDonId(donId).orElse(new AlerteIA());
        alerte.setDon(don);
        alerte.setType(scoreAnomalie >= 0.5f ? "CRITIQUE" : "INFO");
        alerte.setMessage("Analyse automatique du don #" + donId + " : " + (warnings.isEmpty() ? "Aucune anomalie détectée." : String.join(" | ", warnings)));
        alerte.setScoreAnomalie(scoreAnomalie);
        alerte.setDateDetection(LocalDateTime.now());
        alerte.setEstTraitee(false);
        alerte.setRecommandation("Décision suggérée : " + decisionSuggeree + ". Priorité : " + report.get("priorite"));
        alerteIARepository.save(alerte);

        return report;
    }

    /**
     * Outil 2 : Valider (Accepter/Refuser) un don.
     */
    @Transactional
    public Don validateDonation(Long donId, boolean accepter, String raison) {
        Don don = donService.examinerDon(donId, accepter, raison);

        alerteIARepository.findByDonId(donId).ifPresent(a -> {
            a.setEstTraitee(true);
            a.setRecommandation((accepter ? "Validé" : "Refusé") + " manuellement : " + raison);
            alerteIARepository.save(a);
        });
        return don;
    }

    /**
     * Outil 3 : Récupérer les produits arrivant à expiration dans N jours.
     */
    public List<Map<String, Object>> getExpiringProducts(Integer daysLimit) {
        LocalDate dateSeuil = LocalDate.now().plusDays(daysLimit != null ? daysLimit : 3);
        
        // Dons en stock ou validés qui expirent avant le seuil
        List<Don> donsExpirants = donRepository.findAll().stream()
                .filter(d -> d.getDateExpiration() != null 
                        && d.getDateExpiration().isBefore(dateSeuil)
                        && d.getStatut() != StatutDon.DISTRIBUE 
                        && d.getStatut() != StatutDon.ANNULE)
                .collect(Collectors.toList());

        List<Map<String, Object>> result = new ArrayList<>();
        for (Don d : donsExpirants) {
            Map<String, Object> item = new HashMap<>();
            item.put("typeSource", "DON");
            item.put("id", d.getId());
            item.put("titre", d.getTitre());
            item.put("categorie", d.getCategorie());
            item.put("quantite", d.getQuantite());
            item.put("unite", d.getUnite());
            item.put("dateExpiration", d.getDateExpiration());
            item.put("joursRestants", ChronoUnit.DAYS.between(LocalDate.now(), d.getDateExpiration()));
            item.put("statutActuel", d.getStatut().name());
            result.add(item);
        }
        return result;
    }

    /**
     * Outil 4 : Identifier les produits en rupture de stock ou sous le seuil minimum.
     */
    public List<Stock> getLowStockProducts() {
        return stockRepository.findStocksEnAlerte();
    }

    /**
     * Outil 5 : Assigner automatiquement le livreur disponible le plus proche à un don validé.
     */
    @Transactional
    public Map<String, Object> assignNearestDriver(Long donId) {
        Don don = donRepository.findById(donId)
                .orElseThrow(() -> new IllegalArgumentException("Don introuvable : " + donId));

        String adresseDon = don.getAdresseCollecte();
        if (adresseDon == null || adresseDon.trim().isEmpty()) {
            throw new IllegalArgumentException("L'adresse de collecte du don est vide.");
        }

        // Géocoder l'adresse du don
        double[] coordsDon = googleMapsService.geocodeAddress(adresseDon);

        // Trouver les livreurs disponibles
        List<Livreur> livreurs = livreurRepository.findByDisponible(true);
        if (livreurs.isEmpty()) {
            Map<String, Object> errorResult = new HashMap<>();
            errorResult.put("success", false);
            errorResult.put("message", "Aucun livreur disponible pour le moment.");
            return errorResult;
        }

        Livreur closestLivreur = null;
        double minDistance = Double.MAX_VALUE;
        double minDuration = Double.MAX_VALUE;

        for (Livreur l : livreurs) {
            String posLivreur = l.getPositionActuelle();
            double[] coordsLivreur;
            if (posLivreur == null || posLivreur.trim().isEmpty()) {
                // Si pas de position, on utilise une valeur de fallback
                coordsLivreur = new double[]{48.8566, 2.3522};
            } else {
                coordsLivreur = googleMapsService.geocodeAddress(posLivreur);
            }

            double[] distDuration = googleMapsService.calculateDistance(
                    coordsLivreur[0], coordsLivreur[1], coordsDon[0], coordsDon[1]
            );

            if (distDuration[0] < minDistance) {
                minDistance = distDuration[0];
                minDuration = distDuration[1];
                closestLivreur = l;
            }
        }

        if (closestLivreur != null) {
            // Créer la collecte planifiée automatique
            Collecte collecte = collecteRepository.findByDonId(donId).orElse(new Collecte());
            collecte.setDon(don);
            collecte.setLivreur(closestLivreur);
            collecte.setDatePlanifiee(LocalDateTime.now().plusHours(2)); // Planifié dans 2h
            collecte.setStatut("PLANIFIEE");
            collecte.setDistanceKm((float) minDistance);
            collecteRepository.save(collecte);

            // Mettre à jour l'état du don
            don.setStatut(StatutDon.EN_ATTENTE_COLLECTE);
            donRepository.save(don);

            // Désélectionner temporairement la disponibilité du livreur si besoin (selon business rules)
            // closestLivreur.setDisponible(false);
            // livreurRepository.save(closestLivreur);

            Map<String, Object> successResult = new HashMap<>();
            successResult.put("success", true);
            successResult.put("donId", donId);
            successResult.put("livreurId", closestLivreur.getId());
            successResult.put("livreurNom", closestLivreur.getPrenom() + " " + closestLivreur.getNom());
            successResult.put("distanceKm", minDistance);
            successResult.put("tempsEstimeMinutes", minDuration);
            return successResult;
        }

        Map<String, Object> failResult = new HashMap<>();
        failResult.put("success", false);
        failResult.put("message", "Impossible de calculer la distance pour les livreurs.");
        return failResult;
    }

    /**
     * Outil 6 : Optimiser la route d'un livreur (ordre des collectes/livraisons).
     */
    public Map<String, Object> optimizeRoute(Long driverId) {
        Livreur livreur = livreurRepository.findById(driverId)
                .orElseThrow(() -> new IllegalArgumentException("Livreur introuvable : " + driverId));

        // Obtenir toutes les collectes planifiées ou en cours pour ce livreur
        List<Collecte> collectesActives = collecteRepository.findByLivreurId(driverId).stream()
                .filter(c -> c.estPlanifiee() || c.estEnCours())
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("driverId", driverId);
        result.put("driverName", livreur.getPrenom() + " " + livreur.getNom());

        if (collectesActives.isEmpty()) {
            result.put("optimizedWaypoints", new ArrayList<>());
            result.put("message", "Aucune collecte active pour ce livreur.");
            return result;
        }

        // Récupérer les coordonnées de départ du livreur
        double[] currentCoords = googleMapsService.geocodeAddress(
                livreur.getPositionActuelle() != null ? livreur.getPositionActuelle() : "Paris"
        );

        List<double[]> waypointsCoords = new ArrayList<>();
        for (Collecte c : collectesActives) {
            String addr = (c.getDon() != null && c.getDon().getAdresseCollecte() != null) ? c.getDon().getAdresseCollecte() : c.getItineraire();
            if (addr == null || addr.trim().isEmpty()) {
                addr = "Rabat";
            }
            double[] coords = googleMapsService.geocodeAddress(addr);
            waypointsCoords.add(coords);
        }

        // Optimiser l'itinéraire
        List<Integer> optimizedOrder = googleMapsService.optimizeWaypoints(
                currentCoords[0], currentCoords[1], waypointsCoords
        );

        List<Map<String, Object>> orderedCollectes = new ArrayList<>();
        double totalDistance = 0.0;
        double lastLat = currentCoords[0];
        double lastLng = currentCoords[1];

        for (int idx : optimizedOrder) {
            Collecte c = collectesActives.get(idx);
            double[] wp = waypointsCoords.get(idx);

            double[] distDuration = googleMapsService.calculateDistance(lastLat, lastLng, wp[0], wp[1]);
            totalDistance += distDuration[0];

            Map<String, Object> step = new HashMap<>();
            step.put("collecteId", c.getId());
            step.put("donTitre", (c.getDon() != null && c.getDon().getTitre() != null) ? c.getDon().getTitre() : "Collecte Manuelle #" + c.getId());
            step.put("adresse", (c.getDon() != null && c.getDon().getAdresseCollecte() != null) ? c.getDon().getAdresseCollecte() : (c.getItineraire() != null ? c.getItineraire() : "Rabat"));
            step.put("distanceEtapeKm", distDuration[0]);
            step.put("tempsEtapeMinutes", distDuration[1]);

            orderedCollectes.add(step);

            lastLat = wp[0];
            lastLng = wp[1];
        }

        result.put("orderedSteps", orderedCollectes);
        result.put("totalDistanceKm", totalDistance);
        result.put("message", "Route optimisée avec succès.");
        return result;
    }

    /**
     * Outil 7 : Calculer la distance et durée de trajet entre deux adresses textuelles.
     */
    public Map<String, Object> calculateDistance(String origin, String destination) {
        double[] coordsOrigin = googleMapsService.geocodeAddress(origin);
        double[] coordsDest = googleMapsService.geocodeAddress(destination);

        double[] res = googleMapsService.calculateDistance(
                coordsOrigin[0], coordsOrigin[1], coordsDest[0], coordsDest[1]
        );

        Map<String, Object> result = new HashMap<>();
        result.put("depart", origin);
        result.put("arrivee", destination);
        result.put("distanceKm", res[0]);
        result.put("dureeMinutes", res[1]);
        return result;
    }

    /**
     * Outil 8 : Générer un rapport complet sur le Stock (alertes, FIFO, rotation).
     */
    public Map<String, Object> generateStockReport() {
        List<Stock> stocks = stockRepository.findAll();
        List<Don> tousDons = donRepository.findAll();

        Map<String, Object> report = new HashMap<>();
        report.put("dateGeneration", LocalDateTime.now());
        report.put("totalCategories", stocks.stream().map(Stock::getCategorie).distinct().count());
        
        double totalVolume = stocks.stream().mapToDouble(Stock::getQuantite).sum();
        report.put("totalVolumeStock", totalVolume);

        // Niveaux bas
        List<Map<String, Object>> lowStockList = stocks.stream()
                .filter(s -> s.getQuantite() <= s.getSeuilMinimum())
                .map(s -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", s.getId());
                    m.put("categorie", s.getCategorie());
                    m.put("quantite", s.getQuantite());
                    m.put("seuil", s.getSeuilMinimum());
                    return m;
                }).collect(Collectors.toList());
        report.put("alertesStockBas", lowStockList);

        // FIFO recommandations (Dons en stock classés par expiration la plus proche)
        LocalDate seuil5Jours = LocalDate.now().plusDays(5);
        List<Map<String, Object>> fifoRecommendations = tousDons.stream()
                .filter(d -> d.getStatut() == StatutDon.EN_STOCK && d.getDateExpiration() != null)
                .sorted(Comparator.comparing(Don::getDateExpiration))
                .limit(10)
                .map(d -> {
                    long joursRestants = ChronoUnit.DAYS.between(LocalDate.now(), d.getDateExpiration());
                    Map<String, Object> m = new HashMap<>();
                    m.put("donId", d.getId());
                    m.put("titre", d.getTitre());
                    m.put("categorie", d.getCategorie());
                    m.put("expiration", d.getDateExpiration());
                    m.put("quantite", d.getQuantite());
                    m.put("unite", d.getUnite());
                    m.put("joursRestants", joursRestants);
                    m.put("alerteExpiration", joursRestants <= 5);
                    return m;
                }).collect(Collectors.toList());
        report.put("prioritesDistributionFIFO", fifoRecommendations);

        // ⚠️ Détection des stocks expirant dans 5 jours ou moins
        List<Map<String, Object>> stocksExpirants = stocks.stream()
                .filter(s -> s.getDateExpiration() != null && !s.getDateExpiration().isAfter(seuil5Jours))
                .sorted(Comparator.comparing(Stock::getDateExpiration))
                .map(s -> {
                    long joursRestants = ChronoUnit.DAYS.between(LocalDate.now(), s.getDateExpiration());
                    Map<String, Object> m = new HashMap<>();
                    m.put("stockId", s.getId());
                    m.put("categorie", s.getCategorie());
                    m.put("quantite", s.getQuantite());
                    m.put("dateExpiration", s.getDateExpiration());
                    m.put("joursRestants", joursRestants);
                    m.put("niveauUrgence", joursRestants <= 0 ? "EXPIRÉ" : joursRestants <= 2 ? "CRITIQUE" : "URGENT");
                    return m;
                }).collect(Collectors.toList());
        report.put("stocksExpirantBientot", stocksExpirants);
        report.put("nbStocksEnAlerteExpiration", stocksExpirants.size());

        return report;
    }

    /**
     * Outil 9 : Générer un rapport logistique (temps, taux de réussite, distances).
     */
    public Map<String, Object> generateLogisticsReport() {
        List<Collecte> collectes = collecteRepository.findAll();
        List<Mission> missions = missionRepository.findAll();

        Map<String, Object> report = new HashMap<>();
        report.put("dateGeneration", LocalDateTime.now());

        long totalCollectes = collectes.size();
        long completedCollectes = collectes.stream().filter(c -> "TERMINEE".equals(c.getStatut())).count();
        double succesRate = totalCollectes > 0 ? (double) completedCollectes / totalCollectes * 100 : 100.0;

        report.put("totalCollectes", totalCollectes);
        report.put("collectesTerminees", completedCollectes);
        report.put("tauxReussiteCollectes", Math.round(succesRate * 100.0) / 100.0);

        double totalDist = collectes.stream()
                .filter(c -> c.getDistanceKm() != null)
                .mapToDouble(Collecte::getDistanceKm)
                .sum();
        report.put("totalKmParcourusCollecte", Math.round(totalDist * 100.0) / 100.0);

        // Top Livreurs
        Map<String, Long> tasksByDriver = collectes.stream()
                .filter(c -> c.getLivreur() != null && "TERMINEE".equals(c.getStatut()))
                .collect(Collectors.groupingBy(c -> c.getLivreur().getPrenom() + " " + c.getLivreur().getNom(), Collectors.counting()));

        List<Map<String, Object>> topDrivers = tasksByDriver.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .map(e -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("driverName", e.getKey());
                    m.put("missionsCompletees", e.getValue());
                    return m;
                }).collect(Collectors.toList());

        report.put("topLivreursPerformances", topDrivers);
        return report;
    }

    /**
     * Outil 10 : Statistiques globales agrégées du tableau de bord.
     */
    public Map<String, Object> getDashboardStatistics() {
        List<Don> dons = donRepository.findAll();
        List<Stock> stocks = stockRepository.findAll();
        List<Collecte> collectes = collecteRepository.findAll();
        List<AlerteIA> alertes = alerteIARepository.findAll();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalDonsEnregistres", dons.size());
        stats.put("donsEnStock", dons.stream().filter(d -> d.getStatut() == StatutDon.EN_STOCK).count());
        stats.put("donsDistribues", dons.stream().filter(d -> d.getStatut() == StatutDon.DISTRIBUE).count());
        stats.put("donsEnAttenteCollecte", dons.stream().filter(d -> d.getStatut() == StatutDon.EN_ATTENTE_COLLECTE).count());

        long totalCollectes = collectes.size();
        long terminees = collectes.stream().filter(c -> "TERMINEE".equals(c.getStatut())).count();
        stats.put("tauxReussiteMissions", totalCollectes > 0 ? (double) terminees / totalCollectes : 1.0);

        return stats;
    }

    // --- NOUVEAUX OUTILS POUR CHATBOT ASSISTANT ---

    public Map<String, Object> mapDon(Don d) {
        if (d == null) return null;
        Map<String, Object> m = new HashMap<>();
        m.put("id", d.getId());
        m.put("titre", d.getTitre());
        m.put("description", d.getDescription());
        m.put("categorie", d.getCategorie());
        m.put("quantite", d.getQuantite());
        m.put("unite", d.getUnite());
        m.put("statut", d.getStatut() != null ? d.getStatut().name() : null);
        m.put("adresseCollecte", d.getAdresseCollecte());
        m.put("ville", d.getVille());
        m.put("dateExpiration", d.getDateExpiration() != null ? d.getDateExpiration().toString() : null);
        m.put("dateCreation", d.getDateCreation() != null ? d.getDateCreation().toString() : null);
        if (d.getDonateur() != null) {
            m.put("donateurId", d.getDonateur().getId());
            m.put("donateurNom", d.getDonateur().getNom() + " " + d.getDonateur().getPrenom());
        }
        return m;
    }

    public Map<String, Object> mapStock(Stock s) {
        if (s == null) return null;
        Map<String, Object> m = new HashMap<>();
        m.put("id", s.getId());
        m.put("categorie", s.getCategorie());
        m.put("quantite", s.getQuantite());
        m.put("quantiteDisponible", s.getQuantiteDisponible());
        m.put("seuilMinimum", s.getSeuilMinimum());
        m.put("conditionConservation", s.getConditionConservation());
        m.put("temperatureRequise", s.getTemperatureRequise());
        m.put("dateExpiration", s.getDateExpiration() != null ? s.getDateExpiration().toString() : null);
        m.put("dateMiseAJour", s.getDateMiseAJour() != null ? s.getDateMiseAJour().toString() : null);
        m.put("statut", s.getStatut() != null ? s.getStatut().name() : null);
        if (s.getFournisseur() != null) {
            m.put("fournisseurId", s.getFournisseur().getId());
            m.put("fournisseurNom", s.getFournisseur().getNom() + " " + s.getFournisseur().getPrenom());
        }
        return m;
    }

    public Map<String, Object> mapMission(Mission m) {
        if (m == null) return null;
        Map<String, Object> map = new HashMap<>();
        map.put("id", m.getId());
        map.put("type", m.getType());
        map.put("description", m.getDescription());
        map.put("lieu", m.getLieu());
        map.put("statut", m.getStatut() != null ? m.getStatut().name() : null);
        map.put("dateDebut", m.getDateDebut() != null ? m.getDateDebut().toString() : null);
        map.put("dateFin", m.getDateFin() != null ? m.getDateFin().toString() : null);
        map.put("incidentNotes", m.getIncidentNotes());
        map.put("nbBenevoles", m.getNbBenevoles());
        map.put("distanceKm", m.getDistanceKm());
        map.put("dureeEstimeeMinutes", m.getDureeEstimeeMinutes());
        if (m.getLivreur() != null) {
            map.put("livreurId", m.getLivreur().getId());
            map.put("livreurNom", m.getLivreur().getNom() + " " + m.getLivreur().getPrenom());
        }
        if (m.getDon() != null) {
            map.put("donId", m.getDon().getId());
            map.put("donTitre", m.getDon().getTitre());
        }
        if (m.getDemandeDon() != null) {
            map.put("demandeDonId", m.getDemandeDon().getId());
            map.put("demandeDonTitre", m.getDemandeDon().getTitre());
        }
        return map;
    }

    public Map<String, Object> mapDemande(DemandeDon d) {
        if (d == null) return null;
        Map<String, Object> m = new HashMap<>();
        m.put("id", d.getId());
        m.put("titre", d.getTitre());
        m.put("description", d.getDescription());
        m.put("categorie", d.getCategorie());
        m.put("quantite", d.getQuantite());
        m.put("unite", d.getUnite());
        m.put("adresseLivraison", d.getAdresseLivraison());
        m.put("statut", d.getStatut());
        m.put("dateDemande", d.getDateDemande() != null ? d.getDateDemande().toString() : null);
        if (d.getBeneficiaire() != null) {
            m.put("beneficiaireId", d.getBeneficiaire().getId());
            m.put("beneficiaireNom", d.getBeneficiaire().getNom() + " " + d.getBeneficiaire().getPrenom());
        }
        return m;
    }

    public Map<String, Object> mapUser(Utilisateur u) {
        if (u == null) return null;
        Map<String, Object> m = new HashMap<>();
        m.put("id", u.getId());
        m.put("nom", u.getNom());
        m.put("prenom", u.getPrenom());
        m.put("email", u.getEmail());
        m.put("telephone", u.getTelephone());
        m.put("role", u.getRole() != null ? u.getRole().name() : null);
        m.put("estValide", u.isEstValide());
        m.put("ville", u.getVille());
        return m;
    }

    public Map<String, Object> mapFournisseur(FournisseurStockage f) {
        if (f == null) return null;
        Map<String, Object> m = new HashMap<>();
        m.put("id", f.getId());
        m.put("nom", f.getNom());
        m.put("prenom", f.getPrenom());
        m.put("email", f.getEmail());
        m.put("telephone", f.getTelephone());
        m.put("role", f.getRole() != null ? f.getRole().name() : null);
        m.put("estValide", f.isEstValide());
        m.put("ville", f.getVille());
        m.put("nomEntrepot", f.getNomEntrepot());
        m.put("adresseEntrepot", f.getAdresseEntrepot());
        m.put("capaciteTotale", f.getCapaciteTotale());
        m.put("capaciteDisponible", f.getCapaciteDisponible());
        return m;
    }

    public List<Map<String, Object>> getDonations(Long donateurId, String statut) {
        List<Don> list;
        if (donateurId != null) {
            list = donRepository.findByDonateurId(donateurId);
        } else if (statut != null && !statut.trim().isEmpty()) {
            try {
                list = donRepository.findByStatut(StatutDon.valueOf(statut.toUpperCase()));
            } catch (Exception e) {
                list = donRepository.findAll();
            }
        } else {
            list = donRepository.findAll();
        }
        return list.stream().map(this::mapDon).toList();
    }

    @Transactional
    public Map<String, Object> createDonation(String titre, String categorie, Float quantite, String unite, String adresseCollecte, String ville, String description, Long donateurId) {
        Don don = new Don();
        don.setTitre(titre);
        don.setCategorie(categorie);
        don.setQuantite(quantite.doubleValue());
        don.setUnite(unite);
        don.setAdresseCollecte(adresseCollecte);
        don.setVille(ville);
        don.setDescription(description);
        don.setStatut(StatutDon.PUBLIE);
        Don saved = donService.publier(don, donateurId);
        return mapDon(saved);
    }

    @Transactional
    public Map<String, Object> updateDonation(Long id, String statut, String titre, Float quantite) {
        Don don = donRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Don introuvable avec l'id : " + id));
        if (statut != null && !statut.trim().isEmpty()) {
            try {
                don.setStatut(StatutDon.valueOf(statut.toUpperCase()));
            } catch (Exception e) {}
        }
        if (titre != null && !titre.trim().isEmpty()) {
            don.setTitre(titre);
        }
        if (quantite != null) {
            don.setQuantite(quantite.doubleValue());
        }
        Don saved = donRepository.save(don);
        return mapDon(saved);
    }

    @Transactional
    public Map<String, Object> deleteDonation(Long id) {
        if (!donRepository.existsById(id)) {
            throw new IllegalArgumentException("Don introuvable avec l'id : " + id);
        }
        donRepository.deleteById(id);
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Don supprimé avec succès.");
        return result;
    }

    public List<Map<String, Object>> getStocks(String categorie, Long fournisseurId) {
        List<Stock> list;
        if (categorie != null && !categorie.trim().isEmpty()) {
            list = stockRepository.findByCategorie(categorie);
        } else if (fournisseurId != null) {
            list = stockRepository.findByFournisseurId(fournisseurId);
        } else {
            list = stockRepository.findAll();
        }
        return list.stream().map(this::mapStock).toList();
    }

    @Transactional
    public Map<String, Object> updateStock(Long id, Float quantite, Integer seuilMinimum, String dateExpiration) {
        Stock stock = stockRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Stock introuvable avec l'id : " + id));
        if (quantite != null) {
            stock.setQuantite(quantite);
        }
        if (seuilMinimum != null) {
            stock.setSeuilMinimum(seuilMinimum);
        }
        if (dateExpiration != null && !dateExpiration.trim().isEmpty()) {
            stock.setDateExpiration(java.time.LocalDate.parse(dateExpiration));
        }
        stock.setDateMiseAJour(LocalDateTime.now());
        Stock saved = stockRepository.save(stock);
        if (saved.getFournisseur() != null) {
            FournisseurStockage fs = saved.getFournisseur();
            List<Stock> stocksFournisseur = stockRepository.findByFournisseurId(fs.getId());
            double totalQuantite = stocksFournisseur.stream().mapToDouble(Stock::getQuantite).sum();
            float dispo = (fs.getCapaciteTotale() != null ? fs.getCapaciteTotale() : 0.0f) - (float) totalQuantite;
            fs.setCapaciteDisponible(Math.max(0.0f, dispo));
            fournisseurStockageRepository.save(fs);
        }
        return mapStock(saved);
    }

    public List<Map<String, Object>> getMissions(Long livreurId, Long benevoleId, Long associationId, String statut) {
        List<Mission> list;
        if (benevoleId != null) {
            list = affectationMissionRepository.findByBenevoleId(benevoleId).stream()
                    .map(AffectationMission::getMission)
                    .filter(Objects::nonNull)
                    .toList();
        } else if (livreurId != null) {
            list = missionRepository.findByLivreurId(livreurId);
        } else if (associationId != null) {
            list = missionRepository.findByAssociationId(associationId);
        } else if (statut != null && !statut.trim().isEmpty()) {
            try {
                list = missionRepository.findByStatut(StatutMission.valueOf(statut.toUpperCase()));
            } catch (Exception e) {
                list = missionRepository.findAll();
            }
        } else {
            list = missionRepository.findAll();
        }
        return list.stream().map(this::mapMission).toList();
    }

    @Transactional
    public Map<String, Object> acceptMission(Long id, Long livreurId) {
        Mission accepted = missionService.accepterMission(id, livreurId);
        return mapMission(accepted);
    }

    @Transactional
    public Map<String, Object> updateMissionStatus(Long id, String statut) {
        StatutMission newStatut = StatutMission.valueOf(statut.toUpperCase());
        if (newStatut == StatutMission.TERMINEE) {
            return mapMission(missionService.terminerMission(id));
        }
        Mission updated = missionService.changerStatut(id, newStatut);
        return mapMission(updated);
    }

    public List<Map<String, Object>> getDemandes(Long beneficiaireId, String statut) {
        List<DemandeDon> list;
        if (beneficiaireId != null) {
            list = demandeDonRepository.findByBeneficiaireId(beneficiaireId);
        } else if (statut != null && !statut.trim().isEmpty()) {
            list = demandeDonRepository.findAll().stream()
                    .filter(d -> statut.equalsIgnoreCase(d.getStatut()))
                    .toList();
        } else {
            list = demandeDonRepository.findAll();
        }
        return list.stream().map(this::mapDemande).toList();
    }

    @Transactional
    public Map<String, Object> createDemande(String titre, String description, String categorie, Float quantite, String unite, String adresseLivraison, Long beneficiaireId) {
        Utilisateur beneficiaire = utilisateurRepository.findById(beneficiaireId)
                .orElseThrow(() -> new IllegalArgumentException("Bénéficiaire introuvable."));
        DemandeDon demande = new DemandeDon(titre, description, categorie, quantite.doubleValue(), unite, adresseLivraison, beneficiaire);
        DemandeDon saved = demandeDonService.create(demande);
        return mapDemande(saved);
    }

    @Transactional
    public Map<String, Object> updateDemandeStatus(Long id, String statut) {
        DemandeDon saved;
        if ("ACCEPTEE".equalsIgnoreCase(statut)) {
            saved = demandeDonService.accepterDemande(id);
        } else if ("REFUSEE".equalsIgnoreCase(statut)) {
            saved = demandeDonService.refuserDemande(id);
        } else {
            saved = demandeDonService.changerStatut(id, statut);
        }
        return mapDemande(saved);
    }

    @Transactional
    public Map<String, Object> deleteDemande(Long id) {
        if (!demandeDonRepository.existsById(id)) {
            throw new IllegalArgumentException("Demande introuvable avec l'id : " + id);
        }
        demandeDonService.delete(id);
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Demande de don supprimée avec succès.");
        return result;
    }

    public List<Map<String, Object>> getUsers(String role) {
        List<Utilisateur> list;
        if (role != null && !role.trim().isEmpty()) {
            list = utilisateurRepository.findAll().stream()
                    .filter(u -> role.equalsIgnoreCase(u.getRole().name()))
                    .toList();
        } else {
            list = utilisateurRepository.findAll();
        }
        return list.stream().map(this::mapUser).toList();
    }

    @Transactional
    public Map<String, Object> updateUserStatus(Long id, boolean estValide) {
        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable avec l'id : " + id));
        user.setEstValide(estValide);
        Utilisateur saved = utilisateurRepository.save(user);
        return mapUser(saved);
    }

    @Transactional
    public Map<String, Object> updateStorageCapacity(Long fournisseurId, Float capaciteTotale, Float capaciteDisponible) {
        FournisseurStockage fs = fournisseurStockageRepository.findById(fournisseurId)
                .orElseThrow(() -> new IllegalArgumentException("Fournisseur de stockage introuvable avec l'id : " + fournisseurId));
        if (capaciteTotale != null) {
            fs.setCapaciteTotale(capaciteTotale);
        }
        if (capaciteDisponible != null) {
            fs.setCapaciteDisponible(capaciteDisponible);
        }
        FournisseurStockage saved = fournisseurStockageRepository.save(fs);
        return mapFournisseur(saved);
    }

    @Transactional
    public Map<String, Object> refuseMission(Long id) {
        Mission refused = missionService.refuserMission(id);
        return mapMission(refused);
    }

    @Transactional
    public Map<String, Object> reportMissionIncident(Long id, String notes) {
        Mission updated = missionService.signalerIncident(id, notes);
        return mapMission(updated);
    }
}

