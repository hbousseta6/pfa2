package com.example.demo.service;

import com.example.demo.entity.Don;
import com.example.demo.entity.Livreur;
import com.example.demo.entity.Mission;
import com.example.demo.entity.DemandeDon;
import com.example.demo.entity.AffectationMission;
import com.example.demo.entity.Collecte;
import com.example.demo.repository.CollecteRepository;
import com.example.demo.enums.StatutDon;
import com.example.demo.enums.StatutMission;
import com.example.demo.repository.DonRepository;
import com.example.demo.repository.LivreurRepository;
import com.example.demo.repository.MissionRepository;
import com.example.demo.repository.DemandeDonRepository;
import com.example.demo.repository.AffectationMissionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MissionService {

    private static final Logger log = LoggerFactory.getLogger(MissionService.class);

    private final MissionRepository missionRepository;
    private final LivreurRepository livreurRepository;
    private final DonRepository donRepository;
    private final DemandeDonRepository demandeDonRepository;
    private final AffectationMissionRepository affectationMissionRepository;
    private final StockService stockService;
    private final GoogleMapsService googleMapsService;
    private final WebSocketService webSocketService;
    private final BenevoleService benevoleService;
    private final NotificationService notificationService;
    private final CollecteRepository collecteRepository;

    public List<Mission> getAll() {
        return missionRepository.findAll();
    }

    public Mission getById(Long id) {
        return missionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Mission introuvable avec l'id : " + id));
    }

    public List<Mission> getMissionsDisponibles() {
        return missionRepository.findByStatut(StatutMission.DISPONIBLE);
    }

    public List<Mission> getByLivreur(Long livreurId) {
        return missionRepository.findByLivreurId(livreurId);
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Mission accepterMission(Long missionId, Long livreurId) {
        Mission mission = getById(missionId);
        if (mission.getStatut() == StatutMission.ASSIGNEE || mission.getLivreur() != null) {
            throw new IllegalStateException("Cette mission est déjà assignée à un autre livreur.");
        }

        Livreur livreur = livreurRepository.findById(livreurId)
                .orElseThrow(() -> new EntityNotFoundException("Livreur introuvable avec l'id : " + livreurId));

        mission.setLivreur(livreur);
        livreur.setDisponible(false);
        livreurRepository.save(livreur);

        mission.setStatut(StatutMission.ASSIGNEE);
        mission.setDateCollecte(LocalDateTime.now());
        mission.setItineraireCalcule(true);

        // Calcul d'itinéraire avec Google Maps
        String origin = mission.getAdresseDepart();
        String dest = mission.getAdresseArrivee();
        if (origin != null && !origin.trim().isEmpty() && dest != null && !dest.trim().isEmpty()) {
            try {
                double[] coordsOrigin = googleMapsService.geocodeAddress(origin);
                double[] coordsDest = googleMapsService.geocodeAddress(dest);
                double[] res = googleMapsService.calculateDistance(
                        coordsOrigin[0], coordsOrigin[1], coordsDest[0], coordsDest[1]
                );
                mission.setDistanceKm(res[0]);
                mission.setDureeEstimeeMinutes(res[1]);
                mission.setLatitudeDepart(coordsOrigin[0]);
                mission.setLongitudeDepart(coordsOrigin[1]);
                mission.setLatitudeArrivee(coordsDest[0]);
                mission.setLongitudeArrivee(coordsDest[1]);
            } catch (Exception e) {
                log.warn("Impossible de calculer l'itinéraire pour la mission {} : {}", missionId, e.getMessage());
                mission.setItineraireCalcule(false);
            }
        } else {
            mission.setItineraireCalcule(false);
        }

        // Notifier le livreur
        notificationService.createNotification(
                livreurId,
                "MISSION_ASSIGNEE",
                "La mission '" + mission.getDescription() + "' vous a été assignée."
        );

        // Notifier le bénéficiaire (pour une livraison)
        if ("LIVRAISON".equalsIgnoreCase(mission.getType()) && mission.getDemandeDon() != null && mission.getDemandeDon().getBeneficiaire() != null) {
            notificationService.createNotification(
                    mission.getDemandeDon().getBeneficiaire().getId(),
                    "MISSION_ATTRIBUEE",
                    "Le livreur " + livreur.getPrenom() + " " + livreur.getNom() + " a été attribué à la livraison de votre demande '" + mission.getDemandeDon().getTitre() + "'."
            );
        }

        // Notifier le donateur (pour une collecte)
        if ("COLLECTE".equalsIgnoreCase(mission.getType()) && mission.getDon() != null && mission.getDon().getDonateur() != null) {
            notificationService.createNotification(
                    mission.getDon().getDonateur().getId(),
                    "MISSION_ATTRIBUEE",
                    "Le livreur " + livreur.getPrenom() + " " + livreur.getNom() + " a été attribué à la collecte de votre don '" + mission.getDon().getTitre() + "'."
            );
        }

        synchroniserEntitesAssociees(mission, StatutMission.ASSIGNEE);
        Mission saved = missionRepository.save(mission);
        webSocketService.sendUpdate("MISSION_UPDATE", null);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Mission terminerMission(Long missionId) {
        Mission mission = getById(missionId);
        if (mission.getStatut() == StatutMission.TERMINEE) {
            throw new IllegalStateException("Cette mission est déjà terminée.");
        }

        mission.setStatut(StatutMission.TERMINEE);
        mission.setDateLivraison(LocalDateTime.now());

        // Remettre disponible le livreur et incrémenter son compteur de missions
        if (mission.getLivreur() != null) {
            Livreur livreur = mission.getLivreur();
            livreur.setDisponible(true);
            if (livreur.getNbMissionsEffectuees() == null) {
                livreur.setNbMissionsEffectuees(0);
            }
            livreur.setNbMissionsEffectuees(livreur.getNbMissionsEffectuees() + 1);
            livreurRepository.save(livreur);

            // Notifier le livreur
            notificationService.createNotification(
                    livreur.getId(),
                    "MISSION_TERMINEE",
                    "Votre mission '" + mission.getDescription() + "' a été marquée comme terminée."
            );
        }

        // Incrémenter nbMissionsEffectuees pour tous les bénévoles affectés avec statut ACCEPTEE
        List<AffectationMission> affectations = affectationMissionRepository.findByMissionId(missionId);
        for (AffectationMission aff : affectations) {
            if ("ACCEPTEE".equalsIgnoreCase(aff.getStatut()) && aff.getBenevole() != null) {
                benevoleService.incrementerMissions(aff.getBenevole().getId());
                
                // Notifier le bénévole
                notificationService.createNotification(
                        aff.getBenevole().getId(),
                        "MISSION_TERMINEE",
                        "La mission à laquelle vous avez participé ('" + mission.getDescription() + "') est terminée. Merci pour votre aide !"
                );
            }
        }

        if ("COLLECTE".equalsIgnoreCase(mission.getType()) && mission.getDon() != null) {
            Don don = mission.getDon();

            // ✅ Le don est maintenant physiquement à l'entrepôt → incrémenter le stock seulement s'il n'y est pas déjà
            if (don.getStatut() != StatutDon.EN_STOCK) {
                com.example.demo.entity.Stock stock = stockService.ajouterStock(
                        don.getCategorie(),
                        don.getQuantite().floatValue(),
                        null
                );
                don.setStock(stock);
                don.setStatut(StatutDon.EN_STOCK);
                donRepository.save(don);
            }

            // Notifier le donateur
            if (don.getDonateur() != null) {
                notificationService.createNotification(
                        don.getDonateur().getId(),
                        "DON_COLLECTE",
                        "Votre don '" + don.getTitre() + "' a été collecté avec succès et est maintenant en stock à l'entrepôt."
                );
            }
        } else if ("LIVRAISON".equalsIgnoreCase(mission.getType())) {
            // Livraison d'une demande bénéficiaire
            DemandeDon demande = mission.getDemandeDon();
            if (demande != null) {
                demande.setStatut("LIVREE");
                demandeDonRepository.save(demande);
                // Décrémenter le stock et relâcher la réservation
                stockService.livrerStock(demande.getCategorie(), demande.getQuantite().floatValue());

                // Notifier le bénéficiaire
                if (demande.getBeneficiaire() != null) {
                    notificationService.createNotification(
                            demande.getBeneficiaire().getId(),
                            "DEMANDE_LIVREE",
                            "Votre demande de don '" + demande.getTitre() + "' a été livrée avec succès !"
                    );
                }
            }
        }

        synchroniserEntitesAssociees(mission, StatutMission.TERMINEE);
        Mission saved = missionRepository.save(mission);
        webSocketService.sendUpdate("MISSION_UPDATE", null);
        webSocketService.sendUpdate("STOCK_UPDATE", null);
        webSocketService.sendUpdate("DON_UPDATE", null);
        webSocketService.sendUpdate("DEMANDE_UPDATE", null);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Mission refuserMission(Long missionId) {
        Mission mission = getById(missionId);
        if (mission.getStatut() != StatutMission.ASSIGNEE && mission.getStatut() != StatutMission.EN_COURS) {
            throw new IllegalStateException("Impossible de refuser une mission qui n'est pas assignée ou en cours.");
        }
        Livreur livreur = mission.getLivreur();
        if (livreur != null) {
            livreur.setDisponible(true);
            livreurRepository.save(livreur);
        }
        mission.setLivreur(null);
        mission.setStatut(StatutMission.DISPONIBLE);

        synchroniserEntitesAssociees(mission, StatutMission.DISPONIBLE);
        Mission saved = missionRepository.save(mission);
        webSocketService.sendUpdate("MISSION_UPDATE", null);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Mission changerStatut(Long id, StatutMission statut) {
        Mission mission = getById(id);
        mission.setStatut(statut);
        synchroniserEntitesAssociees(mission, statut);
        Mission saved = missionRepository.save(mission);
        webSocketService.sendUpdate("MISSION_UPDATE", null);
        webSocketService.sendUpdate("STOCK_UPDATE", null);
        webSocketService.sendUpdate("DON_UPDATE", null);
        webSocketService.sendUpdate("DEMANDE_UPDATE", null);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void synchroniserEntitesAssociees(Mission mission, StatutMission statut) {
        if (mission == null) return;
        
        // 1. Synchronisation de la Collecte pour les missions de type COLLECTE
        if ("COLLECTE".equalsIgnoreCase(mission.getType()) && mission.getDon() != null) {
            Don don = mission.getDon();
            Collecte col = collecteRepository.findByDonId(don.getId())
                    .orElseGet(() -> {
                        Collecte c = new Collecte();
                        c.setDon(don);
                        return c;
                    });
            
            col.setLivreur(mission.getLivreur());
            
            if (statut == StatutMission.EN_COURS) {
                col.setStatut("EN_COURS");
                col.setDateReelle(LocalDateTime.now());
                don.setStatut(StatutDon.EN_ATTENTE_COLLECTE);
                donRepository.save(don);
            } else if (statut == StatutMission.TERMINEE) {
                col.setStatut("TERMINEE");
                col.setDateReelle(LocalDateTime.now());
                don.setStatut(StatutDon.EN_STOCK);
                donRepository.save(don);
            } else if (statut == StatutMission.DISPONIBLE) {
                col.setStatut("PLANIFIEE");
                col.setLivreur(null);
                don.setStatut(StatutDon.PUBLIE);
                donRepository.save(don);
            } else if (statut == StatutMission.ASSIGNEE) {
                col.setStatut("PLANIFIEE");
                don.setStatut(StatutDon.EN_ATTENTE_COLLECTE);
                donRepository.save(don);
            } else if (statut == StatutMission.ANNULEE) {
                col.setStatut("ANNULEE");
                don.setStatut(StatutDon.ANNULE);
                donRepository.save(don);
            }
            collecteRepository.save(col);
            webSocketService.sendUpdate("COLLECTE_UPDATE", null);
        }
        
        // 2. Synchronisation de la DemandeDon pour les missions de type LIVRAISON
        if ("LIVRAISON".equalsIgnoreCase(mission.getType()) && mission.getDemandeDon() != null) {
            DemandeDon demande = mission.getDemandeDon();
            if (statut == StatutMission.EN_COURS) {
                demande.setStatut("EN_COURS");
                demandeDonRepository.save(demande);
            } else if (statut == StatutMission.TERMINEE) {
                demande.setStatut("LIVREE");
                demandeDonRepository.save(demande);
            } else if (statut == StatutMission.DISPONIBLE) {
                demande.setStatut("ACCEPTEE");
                demandeDonRepository.save(demande);
            } else if (statut == StatutMission.ASSIGNEE) {
                demande.setStatut("ACCEPTEE");
                demandeDonRepository.save(demande);
            } else if (statut == StatutMission.ANNULEE) {
                demande.setStatut("REFUSEE");
                demandeDonRepository.save(demande);
            }
        }
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Mission signalerIncident(Long missionId, String notes) {
        Mission mission = getById(missionId);
        mission.setIncidentNotes(notes);
        Mission saved = missionRepository.save(mission);
        webSocketService.sendUpdate("MISSION_UPDATE", null);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Mission create(Mission mission) {
        Mission saved = missionRepository.save(mission);
        synchroniserEntitesAssociees(saved, saved.getStatut());
        webSocketService.sendUpdate("MISSION_UPDATE", null);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void delete(Long id) {
        missionRepository.deleteById(id);
        webSocketService.sendUpdate("MISSION_UPDATE", null);
    }
}
