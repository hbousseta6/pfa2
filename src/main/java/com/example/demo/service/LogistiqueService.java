package com.example.demo.service;

import com.example.demo.entity.*;
import com.example.demo.enums.StatutDon;
import com.example.demo.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class LogistiqueService {

    private final CollecteRepository collecteRepository;
    private final LivreurRepository livreurRepository;
    private final BenevoleRepository benevoleRepository;
    private final DemandeAideLivreurRepository demandeAideLivreurRepository;
    private final DonRepository donRepository;
    private final StockService stockService;
    private final NotificationService notificationService;
    private final WebSocketService webSocketService;

    public String determinerMoyenTransport(Don don, Float distanceKm) {
        if (don == null) return "Véhicule Standard";
        String cat = don.getCategorie() != null ? don.getCategorie().toLowerCase() : "";
        Double qty = don.getQuantite() != null ? don.getQuantite() : 0.0;
        float dist = distanceKm != null ? distanceKm : 0.0f;

        if (cat.equals("frais") || cat.contains("viande") || cat.contains("poisson")) {
            return "Véhicule Frigorifique (Obligatoire)";
        } else if (qty >= 200.0 || dist >= 15.0f) {
            return "Camionnette";
        } else {
            return "Véhicule Standard / Léger";
        }
    }

    public List<Collecte> getCollectesParVille(String ville) {
        return collecteRepository.findAll().stream()
                .filter(c -> {
                    if (c.getDon() != null) {
                        return ville.equalsIgnoreCase(c.getDon().getVille());
                    }
                    if (c.getItineraire() != null) {
                        String iti = c.getItineraire().toLowerCase();
                        String v = ville.toLowerCase();
                        if (iti.contains(v)) {
                            return true;
                        }
                        if (v.equals("rabat")) {
                            return iti.contains("agdal") || iti.contains("irfane") || iti.contains("riad");
                        }
                    }
                    return false;
                })
                .map(c -> {
                    if (c.getMoyenTransportRequis() == null) {
                        c.setMoyenTransportRequis(determinerMoyenTransport(c.getDon(), c.getDistanceKm()));
                        collecteRepository.save(c);
                    }
                    return c;
                })
                .toList();
    }

    public Collecte assignerLivreur(Long collecteId, Long livreurId) {
        Collecte collecte = collecteRepository.findById(collecteId)
                .orElseThrow(() -> new EntityNotFoundException("Collecte introuvable avec l'id : " + collecteId));
        Livreur livreur = livreurRepository.findById(livreurId)
                .orElseThrow(() -> new EntityNotFoundException("Livreur introuvable avec l'id : " + livreurId));

        collecte.setLivreur(livreur);
        if (collecte.getMoyenTransportRequis() == null) {
            collecte.setMoyenTransportRequis(determinerMoyenTransport(collecte.getDon(), collecte.getDistanceKm()));
        }

        if (collecte.getDon() != null) {
            Don don = collecte.getDon();
            don.setStatut(StatutDon.EN_ATTENTE_COLLECTE);
            donRepository.save(don);
            
            // Notifier le donateur
            if (don.getDonateur() != null) {
                notificationService.createNotification(
                        don.getDonateur().getId(),
                        "DON_ATTRIBUE",
                        "Votre don '" + don.getTitre() + "' a été attribué au livreur " + livreur.getPrenom() + " " + livreur.getNom() + "."
                );
            }
        }

        // Notifier le livreur
        notificationService.createNotification(
                livreur.getId(),
                "COLLECTE_ASSIGNEE",
                "La collecte du don '" + (collecte.getDon() != null ? collecte.getDon().getTitre() : "don") + "' vous a été attribuée."
        );

        return collecteRepository.save(collecte);
    }

    public DemandeAideLivreur demanderAide(Long livreurId, Long collecteId) {
        Livreur livreur = livreurRepository.findById(livreurId)
                .orElseThrow(() -> new EntityNotFoundException("Livreur introuvable avec l'id : " + livreurId));
        Collecte collecte = collecteRepository.findById(collecteId)
                .orElseThrow(() -> new EntityNotFoundException("Collecte introuvable avec l'id : " + collecteId));

        DemandeAideLivreur demande = DemandeAideLivreur.builder()
                .livreur(livreur)
                .collecte(collecte)
                .statut("EN_ATTENTE")
                .dateCreation(LocalDateTime.now())
                .build();

        return demandeAideLivreurRepository.save(demande);
    }

    public DemandeAideLivreur demanderAideParDon(Long livreurId, Long donId) {
        Livreur livreur = livreurRepository.findById(livreurId)
                .orElseThrow(() -> new EntityNotFoundException("Livreur introuvable avec l'id : " + livreurId));
        Collecte collecte = collecteRepository.findByDonId(donId)
                .orElseThrow(() -> new EntityNotFoundException("Collecte introuvable pour le don avec l'id : " + donId));

        DemandeAideLivreur demande = DemandeAideLivreur.builder()
                .livreur(livreur)
                .collecte(collecte)
                .statut("EN_ATTENTE")
                .dateCreation(LocalDateTime.now())
                .build();

        return demandeAideAideLivreur(demande);
    }

    private DemandeAideLivreur demandeAideAideLivreur(DemandeAideLivreur demande) {
        return demandeAideLivreurRepository.save(demande);
    }

    public List<DemandeAideLivreur> getDemandesAideParVille(String ville) {
        return demandeAideLivreurRepository.findByStatutAndLivreurVille("EN_ATTENTE", ville);
    }

    public DemandeAideLivreur accepterAide(Long demandeId, Long benevoleId) {
        DemandeAideLivreur demande = demandeAideLivreurRepository.findById(demandeId)
                .orElseThrow(() -> new EntityNotFoundException("Demande d'aide introuvable"));
        Benevole benevole = benevoleRepository.findById(benevoleId)
                .orElseThrow(() -> new EntityNotFoundException("Bénévole introuvable"));

        demande.setBenevole(benevole);
        demande.setStatut("ACCEPTEE");
        DemandeAideLivreur saved = demandeAideLivreurRepository.save(demande);

        // Notifier le livreur
        if (demande.getLivreur() != null) {
            notificationService.createNotification(
                    demande.getLivreur().getId(),
                    "AIDE_VOLONTAIRE_ACCEPTEE",
                    "Le bénévole " + benevole.getPrenom() + " " + benevole.getNom() + " a accepté de venir en renfort pour votre collecte."
            );
        }

        // Mettre à jour les interfaces via WebSocket
        webSocketService.sendUpdate("MISSION_UPDATE", null);
        webSocketService.sendUpdate("COLLECTE_UPDATE", null);

        return saved;
    }

    public Collecte scanQrDonateur(Long collecteId) {
        Collecte collecte = collecteRepository.findById(collecteId)
                .orElseThrow(() -> new EntityNotFoundException("Collecte introuvable"));
        
        collecte.setQrCodeDonateurScanne(true);
        collecte.setStatut("EN_COURS");
        
        if (collecte.getDon() != null) {
            Don don = collecte.getDon();
            don.setStatut(StatutDon.EN_ATTENTE_COLLECTE);
            donRepository.save(don);
        }
        
        return collecteRepository.save(collecte);
    }

    public Collecte scanQrFournisseur(Long collecteId, boolean dlcValidees) {
        Collecte collecte = collecteRepository.findById(collecteId)
                .orElseThrow(() -> new EntityNotFoundException("Collecte introuvable"));

        collecte.setQrCodeFournisseurScanne(true);
        collecte.setDlcValidees(dlcValidees);

        if (dlcValidees) {
            collecte.setStatut("TERMINEE");
            collecte.setDateReelle(LocalDateTime.now());

            if (collecte.getDon() != null) {
                Don don = collecte.getDon();
                if (don.getStatut() != StatutDon.EN_STOCK) {
                    don.setStatut(StatutDon.EN_STOCK);
                    donRepository.save(don);
                    stockService.ajouterStock(don.getCategorie(), don.getQuantite().floatValue(), null);
                }
            }
        } else {
            collecte.setStatut("ANNULEE");
            if (collecte.getDon() != null) {
                Don don = collecte.getDon();
                don.setStatut(StatutDon.ANNULE);
                donRepository.save(don);
            }
        }

        return collecteRepository.save(collecte);
    }
}
