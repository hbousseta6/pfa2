package com.example.demo.service;

import com.example.demo.entity.Don;
import com.example.demo.entity.Donateur;

import com.example.demo.entity.Collecte;
import com.example.demo.repository.CollecteRepository;
import com.example.demo.enums.StatutDon;
import com.example.demo.repository.DonRepository;
import com.example.demo.repository.DonateurRepository;
import com.example.demo.entity.Mission;
import com.example.demo.enums.StatutMission;
import com.example.demo.repository.MissionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DonService {

    private final DonRepository donRepository;
    private final com.example.demo.repository.UtilisateurRepository utilisateurRepository;
    private final StockService stockService;
    private final MissionRepository missionRepository;
    private final WebSocketService webSocketService;
    private final NotificationService notificationService;
    private final CollecteRepository collecteRepository;

    public List<Don> getAll() {
        return donRepository.findAll();
    }

    public Don getById(Long id) {
        return donRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Don introuvable avec l'id : " + id));
    }

    public List<Don> getByStatut(StatutDon statut) {
        return donRepository.findByStatutOrderByDateCreationDesc(statut);
    }

    public List<Don> getByDonateur(Long donateurId) {
        return donRepository.findByDonateurId(donateurId);
    }

    public List<Don> getByCategorie(String categorie) {
        return donRepository.findByCategorie(categorie);
    }

    public List<Don> getDonsDisponibles() {
        return donRepository.findDonsPubliesNonCollectes();
    }

    public List<Don> getDonsProches(Double lat, Double lng, Double rayon) {
        return donRepository.findDonsProches(lat, lng, rayon);
    }

    public List<Don> getDonsExpirantAvant(LocalDate date) {
        return donRepository.findByDateExpirationBeforeAndStatutNot(date, StatutDon.DISTRIBUE);
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Don publier(Don don, Long donateurId) {
        com.example.demo.entity.Utilisateur donateur = utilisateurRepository.findById(donateurId)
                .orElseThrow(() -> new EntityNotFoundException("Donateur introuvable avec l'id : " + donateurId));

        don.setDonateur(donateur);
        don.setStatut(StatutDon.EN_ATTENTE);

        Don saved = donRepository.save(don);
        
        // Notifier le donateur de la publication
        notificationService.createNotification(
                donateurId,
                "DON_PUBLIE",
                "Votre don '" + don.getTitre() + "' a été publié avec succès et est en attente d'examen."
        );
        
        webSocketService.sendUpdate("DON_UPDATE", saved);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Don examinerDon(Long donId, boolean accepter, String raisonRefus) {
        Don don = getById(donId);
        if (accepter) {
            don.setStatut(StatutDon.ACCEPTE);
            // NE PAS ajouter au stock ici : le don n'est pas encore à l'entrepôt.
            // Le stock sera incrémenté seulement quand la mission de COLLECTE est TERMINÉE.

            Mission mission = new Mission();
            mission.setDon(don);
            mission.setType("COLLECTE");
            mission.setDescription("Collecte du don : " + don.getTitre());
            mission.setAdresseDepart(don.getAdresseCollecte());
            mission.setAdresseArrivee("Entrepôt central");
            mission.setLieu(don.getVille());
            mission.setNbBenevoles(0);
            mission.setStatut(StatutMission.DISPONIBLE);
            mission.setDatePlanification(LocalDateTime.now());
            missionRepository.save(mission);

            // Créer et enregistrer la Collecte correspondante
            Collecte collecte = new Collecte();
            collecte.setDon(don);
            collecte.setStatut("PLANIFIEE");
            collecte.setDatePlanifiee(LocalDateTime.now().plusHours(2));
            collecte.setItineraire("Collecte du don : " + don.getTitre() + " à " + don.getAdresseCollecte());
            collecteRepository.save(collecte);

            // Notifier le donateur
            if (don.getDonateur() != null) {
                notificationService.createNotification(
                        don.getDonateur().getId(),
                        "DON_ACCEPTE",
                        "Votre don '" + don.getTitre() + "' a été accepté. Un livreur va venir le récupérer."
                );
            }

            webSocketService.sendUpdate("MISSION_UPDATE", null);
            webSocketService.sendUpdate("COLLECTE_UPDATE", null);
        } else {
            don.setStatut(StatutDon.REFUSE);
            // Notifier le donateur
            if (don.getDonateur() != null) {
                notificationService.createNotification(
                        don.getDonateur().getId(),
                        "DON_REFUSE",
                        "Votre don '" + don.getTitre() + "' a été refusé. Raison : " + (raisonRefus != null ? raisonRefus : "non renseignée")
                );
            }
        }
        Don saved = donRepository.save(don);
        webSocketService.sendUpdate("DON_UPDATE", saved);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Don update(Long id, Don details) {
        Don don = getById(id);

        don.setTitre(details.getTitre());
        don.setCategorie(details.getCategorie());
        don.setQuantite(details.getQuantite());
        don.setUnite(details.getUnite());
        don.setDescription(details.getDescription());
        don.setLocalisation(details.getLocalisation());
        don.setAdresseCollecte(details.getAdresseCollecte());
        don.setVille(details.getVille());
        don.setLatitude(details.getLatitude());
        don.setLongitude(details.getLongitude());
        don.setDateExpiration(details.getDateExpiration());
        don.setPhotos(details.getPhotos());
        don.setStatut(details.getStatut());
        if (details.getDonateur() != null) {
            don.setDonateur(details.getDonateur());
        }

        Don saved = donRepository.save(don);

        // Notifier le donateur de la modification
        if (saved.getDonateur() != null) {
            notificationService.createNotification(
                saved.getDonateur().getId(),
                "DON_MODIFIE",
                "Le don '" + saved.getTitre() + "' a été mis à jour."
            );
        }

        webSocketService.sendUpdate("DON_UPDATE", saved);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Don changerStatut(Long id, StatutDon statut) {
        Don don = getById(id);
        StatutDon old = don.getStatut();
        
        if ((statut == StatutDon.VALIDE || statut == StatutDon.ACCEPTE) && (old != StatutDon.VALIDE && old != StatutDon.ACCEPTE)) {
            List<Mission> existingMissions = missionRepository.findByDonId(id);
            if (existingMissions.isEmpty()) {
                return examinerDon(id, true, "Validé via changement de statut");
            }
        } else if ((statut == StatutDon.REFUSE || statut == StatutDon.ANNULE) && (old != StatutDon.REFUSE && old != StatutDon.ANNULE)) {
            return examinerDon(id, false, "Refusé via changement de statut");
        }

        don.setStatut(statut);
        Don saved = donRepository.save(don);
        
        if (saved.getDonateur() != null) {
            notificationService.notifierChangementStatut(
                    saved.getDonateur().getId(),
                    "don '" + saved.getTitre() + "'",
                    old.name(),
                    statut.name()
            );
        }
        
        webSocketService.sendUpdate("DON_UPDATE", saved);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void supprimer(Long id) {
        Don don = getById(id);

        if (don.getStatut() == StatutDon.COLLECTE || don.getStatut() == StatutDon.DISTRIBUE) {
            throw new IllegalStateException("Impossible de supprimer un don déjà collecté ou distribué");
        }

        // Notifier le donateur de la suppression
        if (don.getDonateur() != null) {
            notificationService.createNotification(
                don.getDonateur().getId(),
                "DON_SUPPRIME",
                "Le don '" + don.getTitre() + "' a été supprimé."
            );
        }

        donRepository.deleteById(id);
    }
}