package com.example.demo.controller;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Beneficiaire;
import com.example.demo.repository.BeneficiaireRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/beneficiaires")
@RequiredArgsConstructor
public class BeneficiaireController {

    private final BeneficiaireRepository beneficiaireRepository;

    // GET /api/beneficiaires
    @GetMapping
    public ResponseEntity<ApiResponse<List<Beneficiaire>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(beneficiaireRepository.findAll()));
    }

    // GET /api/beneficiaires/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Beneficiaire>> getById(@PathVariable Long id) {
        return beneficiaireRepository.findById(id)
                .map(b -> ResponseEntity.ok(ApiResponse.ok(b)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Bénéficiaire introuvable avec l'id : " + id)));
    }

    // POST /api/beneficiaires
    @PostMapping
    public ResponseEntity<ApiResponse<Beneficiaire>> create(@RequestBody Beneficiaire beneficiaire) {
        Beneficiaire saved = beneficiaireRepository.save(beneficiaire);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Bénéficiaire enregistré", saved));
    }

    // PUT /api/beneficiaires/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Beneficiaire>> update(
            @PathVariable Long id, @RequestBody Beneficiaire details) {
        return beneficiaireRepository.findById(id).map(b -> {
            b.setNom(details.getNom());
            b.setPrenom(details.getPrenom());
            b.setTelephone(details.getTelephone());
            b.setAdresse(details.getAdresse());
            b.setSituationSociale(details.getSituationSociale());
            b.setTailleFamille(details.getTailleFamille());
            b.setScorePriorite(details.getScorePriorite());
            b.setStatut(details.getStatut());
            return ResponseEntity.ok(ApiResponse.ok("Bénéficiaire mis à jour", beneficiaireRepository.save(b)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Bénéficiaire introuvable avec l'id : " + id)));
    }

    // DELETE /api/beneficiaires/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!beneficiaireRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Bénéficiaire introuvable avec l'id : " + id));
        }
        beneficiaireRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Bénéficiaire supprimé", null));
    }

    // GET /api/beneficiaires/prioritaires
    @GetMapping("/prioritaires")
    public ResponseEntity<ApiResponse<List<Beneficiaire>>> getPrioritaires() {
        return ResponseEntity.ok(ApiResponse.ok(
                beneficiaireRepository.findAllByOrderByScorePrioriteDesc()));
    }

    // GET /api/beneficiaires/situation/{situation}
    @GetMapping("/situation/{situation}")
    public ResponseEntity<ApiResponse<List<Beneficiaire>>> getBySituation(@PathVariable String situation) {
        return ResponseEntity.ok(ApiResponse.ok(
                beneficiaireRepository.findBySituationSociale(situation)));
    }

    // PATCH /api/beneficiaires/{id}/statut
    @PatchMapping("/{id}/statut")
    public ResponseEntity<ApiResponse<Beneficiaire>> updateStatut(
            @PathVariable Long id, @RequestParam String statut) {
        return beneficiaireRepository.findById(id).map(b -> {
            b.setStatut(statut);
            return ResponseEntity.ok(ApiResponse.ok("Statut mis à jour", beneficiaireRepository.save(b)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Bénéficiaire introuvable avec l'id : " + id)));
    }
}

