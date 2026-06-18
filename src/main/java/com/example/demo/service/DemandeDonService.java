package com.example.demo.service;

import com.example.demo.entity.DemandeDon;
import com.example.demo.entity.Utilisateur;
import com.example.demo.entity.Mission;
import com.example.demo.enums.StatutMission;
import com.example.demo.repository.DemandeDonRepository;
import com.example.demo.repository.UtilisateurRepository;
import com.example.demo.repository.MissionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DemandeDonService {

    private final DemandeDonRepository demandeDonRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final StockService stockService;
    private final MissionRepository missionRepository;
    private final WebSocketService webSocketService;
    private final NotificationService notificationService;

    public List<DemandeDon> getAll() {
        return demandeDonRepository.findAll();
    }

    public List<DemandeDon> getByBeneficiaire(Long beneficiaireId) {
        return demandeDonRepository.findByBeneficiaireId(beneficiaireId);
    }

    public DemandeDon getById(Long id) {
        return demandeDonRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Demande introuvable avec l'id : " + id));
    }

    @Transactional
    public DemandeDon create(DemandeDon demande) {
        if (demande.getBeneficiaire() == null || demande.getBeneficiaire().getId() == null) {
            throw new IllegalArgumentException("Bénéficiaire manquant ou non valide.");
        }
        
        // Valider et réserver le stock d'abord
        stockService.reserverStock(demande.getCategorie(), demande.getQuantite().floatValue());

        Utilisateur beneficiaire = utilisateurRepository.findById(demande.getBeneficiaire().getId())
                .orElseThrow(() -> new IllegalArgumentException("Bénéficiaire introuvable."));
        
        demande.setBeneficiaire(beneficiaire);
        demande.setStatut("EN_ATTENTE");
        
        DemandeDon saved = demandeDonRepository.save(demande);
        
        // Envoyer une notification automatique lors de la création
        notificationService.createNotification(
                beneficiaire.getId(),
                "DEMANDE_CREEE",
                "Votre demande de don '" + demande.getTitre() + "' a été créée avec succès et le stock est réservé."
        );
        
        webSocketService.sendUpdate("DEMANDE_UPDATE", saved);
        return saved;
    }

    @Transactional
    public DemandeDon update(Long id, DemandeDon details) {
        DemandeDon d = getById(id);
        d.setTitre(details.getTitre());
        d.setDescription(details.getDescription());
        d.setCategorie(details.getCategorie());
        d.setQuantite(details.getQuantite());
        d.setUnite(details.getUnite());
        d.setAdresseLivraison(details.getAdresseLivraison());
        
        DemandeDon saved = demandeDonRepository.save(d);
        webSocketService.sendUpdate("DEMANDE_UPDATE", saved);
        return saved;
    }

    @Transactional
    public DemandeDon accepterDemande(Long id) {
        DemandeDon demande = getById(id);
        String ancienStatut = demande.getStatut();
        if ("ACCEPTEE".equalsIgnoreCase(ancienStatut)) {
            return demande;
        }

        demande.setStatut("ACCEPTEE");
        DemandeDon saved = demandeDonRepository.save(demande);

        // Créer la mission de livraison
        Mission mission = new Mission();
        mission.setDemandeDon(saved);
        mission.setType("LIVRAISON");
        mission.setDescription("Livraison pour demande bénéficiaire : " + saved.getTitre());
        mission.setAdresseDepart("Entrepôt central");
        mission.setAdresseArrivee(saved.getAdresseLivraison());
        mission.setLieu(saved.getAdresseLivraison());
        mission.setNbBenevoles(0);
        mission.setStatut(StatutMission.DISPONIBLE);
        mission.setDatePlanification(LocalDateTime.now());
        missionRepository.save(mission);
        
        // Notifier le bénéficiaire
        if (saved.getBeneficiaire() != null) {
            notificationService.createNotification(
                    saved.getBeneficiaire().getId(),
                    "DEMANDE_ACCEPTEE",
                    "Votre demande '" + saved.getTitre() + "' a été acceptée. Une livraison est en cours de planification."
            );
        }

        webSocketService.sendUpdate("MISSION_UPDATE", null);
        webSocketService.sendUpdate("DEMANDE_UPDATE", saved);
        return saved;
    }

    @Transactional
    public DemandeDon refuserDemande(Long id) {
        DemandeDon demande = getById(id);
        String ancienStatut = demande.getStatut();
        if ("REFUSEE".equalsIgnoreCase(ancienStatut)) {
            return demande;
        }

        demande.setStatut("REFUSEE");
        DemandeDon saved = demandeDonRepository.save(demande);

        // Libérer le stock réservé via stockService
        stockService.libererStock(saved.getCategorie(), saved.getQuantite().floatValue());
        
        // Notifier le bénéficiaire
        if (saved.getBeneficiaire() != null) {
            notificationService.createNotification(
                    saved.getBeneficiaire().getId(),
                    "DEMANDE_REFUSEE",
                    "Votre demande '" + saved.getTitre() + "' a été refusée et le stock réservé a été libéré."
            );
        }

        webSocketService.sendUpdate("DEMANDE_UPDATE", saved);
        return saved;
    }

    @Transactional
    public DemandeDon changerStatut(Long id, String statut) {
        DemandeDon demande = getById(id);
        demande.setStatut(statut);
        DemandeDon saved = demandeDonRepository.save(demande);
        webSocketService.sendUpdate("DEMANDE_UPDATE", saved);
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        if (!demandeDonRepository.existsById(id)) {
            throw new EntityNotFoundException("Demande introuvable avec l'id : " + id);
        }
        demandeDonRepository.deleteById(id);
    }
}
