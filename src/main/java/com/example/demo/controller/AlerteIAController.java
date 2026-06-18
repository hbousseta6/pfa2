package com.example.demo.controller;
import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.AlerteIA;
import com.example.demo.entity.Don;
import com.example.demo.enums.StatutDon;
import com.example.demo.repository.AlerteIARepository;
import com.example.demo.repository.DonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/alertes-ia")
@RequiredArgsConstructor
public class AlerteIAController {

    private final AlerteIARepository alerteIARepository;
    private final DonRepository donRepository;

    // GET /api/alertes-ia
    @GetMapping
    public ResponseEntity<ApiResponse<List<AlerteIA>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(alerteIARepository.findAll()));
    }

    // GET /api/alertes-ia/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AlerteIA>> getById(@PathVariable Long id) {
        return alerteIARepository.findById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Alerte introuvable avec l'id : " + id)));
    }

    // POST /api/alertes-ia
    @PostMapping
    public ResponseEntity<ApiResponse<AlerteIA>> create(@RequestBody AlerteIA alerte) {
        AlerteIA saved = alerteIARepository.save(alerte);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Alerte enregistrée", saved));
    }

    // DELETE /api/alertes-ia/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!alerteIARepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Alerte introuvable avec l'id : " + id));
        }
        alerteIARepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Alerte supprimée", null));
    }

    // GET /api/alertes-ia/non-traitees
    @GetMapping("/non-traitees")
    public ResponseEntity<ApiResponse<List<AlerteIA>>> getNonTraitees() {
        // Avant de retourner les alertes, scanner les dons expirant dans 5 jours
        // et créer des alertes IA si elles n'existent pas encore
        scanEtCreerAlertesExpiration(5);
        return ResponseEntity.ok(ApiResponse.ok(
                alerteIARepository.findByEstTraiteeFalseOrderByScoreAnomalieDesc()));
    }

    // GET /api/alertes-ia/critiques?seuil=0.8
    @GetMapping("/critiques")
    public ResponseEntity<ApiResponse<List<AlerteIA>>> getCritiques(
            @RequestParam(defaultValue = "0.8") Float seuil) {
        return ResponseEntity.ok(ApiResponse.ok(alerteIARepository.findAlertesCritiques(seuil)));
    }

    // GET /api/alertes-ia/don/{donId}
    @GetMapping("/don/{donId}")
    public ResponseEntity<ApiResponse<AlerteIA>> getByDon(@PathVariable Long donId) {
        return alerteIARepository.findByDonId(donId)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Aucune alerte pour le don id : " + donId)));
    }

    // PATCH /api/alertes-ia/{id}/traiter
    @PatchMapping("/{id}/traiter")
    public ResponseEntity<ApiResponse<AlerteIA>> traiterAlerte(@PathVariable Long id) {
        return alerteIARepository.findById(id).map(a -> {
            a.setEstTraitee(true);
            return ResponseEntity.ok(ApiResponse.ok("Alerte marquée comme traitée", alerteIARepository.save(a)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Alerte introuvable avec l'id : " + id)));
    }

    /**
     * Scan automatique : crée une AlerteIA pour chaque don expirant dans N jours
     * si aucune alerte active n'existe déjà pour ce don.
     */
    private void scanEtCreerAlertesExpiration(int jours) {
        LocalDate seuil = LocalDate.now().plusDays(jours);
        List<Don> donsExpirants = donRepository.findAll().stream()
                .filter(d -> d.getDateExpiration() != null
                        && !d.getDateExpiration().isAfter(seuil)
                        && d.getStatut() != StatutDon.DISTRIBUE
                        && d.getStatut() != StatutDon.ANNULE
                        && d.getStatut() != StatutDon.REFUSE)
                .toList();

        for (Don don : donsExpirants) {
            // Ne créer une alerte que si aucune alerte n'existe déjà pour ce don (relation OneToOne)
            boolean alerteExistante = alerteIARepository.findByDonId(don.getId()).isPresent();

            if (!alerteExistante) {
                long joursRestants = ChronoUnit.DAYS.between(LocalDate.now(), don.getDateExpiration());
                float score;
                String niveau;
                String emoji;

                if (joursRestants < 0) {
                    score = 0.95f; niveau = "EXPIRÉ"; emoji = "⛔";
                } else if (joursRestants == 0) {
                    score = 0.90f; niveau = "CRITIQUE"; emoji = "🚨";
                } else if (joursRestants <= 2) {
                    score = 0.75f; niveau = "CRITIQUE"; emoji = "🔴";
                } else {
                    score = 0.55f; niveau = "URGENT"; emoji = "⚠️";
                }

                AlerteIA alerte = new AlerteIA();
                alerte.setDon(don);
                alerte.setType("EXPIRATION_IMMINENTE");
                alerte.setMessage(emoji + " Don \"" + don.getTitre() + "\" : "
                        + (joursRestants < 0
                            ? "Expiré depuis " + Math.abs(joursRestants) + " jour(s) !"
                            : joursRestants == 0
                                ? "Expire AUJOURD'HUI !"
                                : "Expire dans " + joursRestants + " jour(s) (le " + don.getDateExpiration() + ").")
                        + " Catégorie : " + don.getCategorie()
                        + " | Quantité : " + don.getQuantite() + " " + (don.getUnite() != null ? don.getUnite() : "unités"));
                alerte.setScoreAnomalie(score);
                alerte.setDateDetection(LocalDateTime.now());
                alerte.setEstTraitee(false);
                alerte.setRecommandation("Niveau " + niveau
                        + " : Distribuer ou retirer ce don en priorité absolue avant expiration.");
                alerteIARepository.save(alerte);
            }
        }
    }
}
