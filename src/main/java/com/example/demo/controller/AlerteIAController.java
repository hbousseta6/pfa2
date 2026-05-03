package com.example.demo.controller;
import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.AlerteIA;
import com.example.demo.repository.AlerteIARepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alertes-ia")
@RequiredArgsConstructor
public class AlerteIAController {

    private final AlerteIARepository alerteIARepository;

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
}
