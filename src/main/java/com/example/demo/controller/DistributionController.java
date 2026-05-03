package com.example.demo.controller;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Distribution;
import com.example.demo.enums.StatutDistribution;
import com.example.demo.repository.DistributionRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/distributions")
@RequiredArgsConstructor
public class DistributionController {

    private final DistributionRepository distributionRepository;

    // GET /api/distributions
    @GetMapping
    public ResponseEntity<ApiResponse<List<Distribution>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(distributionRepository.findAll()));
    }

    // GET /api/distributions/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Distribution>> getById(@PathVariable Long id) {
        return distributionRepository.findById(id)
                .map(d -> ResponseEntity.ok(ApiResponse.ok(d)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Distribution introuvable avec l'id : " + id)));
    }

    // POST /api/distributions
    @PostMapping
    public ResponseEntity<ApiResponse<Distribution>> create(@RequestBody Distribution distribution) {
        Distribution saved = distributionRepository.save(distribution);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Distribution enregistrée", saved));
    }

    // PUT /api/distributions/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Distribution>> update(
            @PathVariable Long id, @RequestBody Distribution details) {
        return distributionRepository.findById(id).map(d -> {
            d.setDate(details.getDate());
            d.setQuantiteDistribuee(details.getQuantiteDistribuee());
            d.setStatut(details.getStatut());
            d.setRapport(details.getRapport());
            d.setNbBeneficiaires(details.getNbBeneficiaires());
            return ResponseEntity.ok(ApiResponse.ok("Distribution mise à jour", distributionRepository.save(d)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Distribution introuvable avec l'id : " + id)));
    }

    // DELETE /api/distributions/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!distributionRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Distribution introuvable avec l'id : " + id));
        }
        distributionRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Distribution supprimée", null));
    }

    // GET /api/distributions/association/{associationId}
    @GetMapping("/association/{associationId}")
    public ResponseEntity<ApiResponse<List<Distribution>>> getByAssociation(@PathVariable Long associationId) {
        return ResponseEntity.ok(ApiResponse.ok(distributionRepository.findByAssociationId(associationId)));
    }

    // GET /api/distributions/beneficiaire/{beneficiaireId}
    @GetMapping("/beneficiaire/{beneficiaireId}")
    public ResponseEntity<ApiResponse<List<Distribution>>> getByBeneficiaire(@PathVariable Long beneficiaireId) {
        return ResponseEntity.ok(ApiResponse.ok(distributionRepository.findByBeneficiaireId(beneficiaireId)));
    }

    // GET /api/distributions/statut/{statut}
    @GetMapping("/statut/{statut}")
    public ResponseEntity<ApiResponse<List<Distribution>>> getByStatut(@PathVariable StatutDistribution statut) {
        return ResponseEntity.ok(ApiResponse.ok(distributionRepository.findByStatut(statut)));
    }

    // PATCH /api/distributions/{id}/statut
    @PatchMapping("/{id}/statut")
    public ResponseEntity<ApiResponse<Distribution>> updateStatut(
            @PathVariable Long id, @RequestParam StatutDistribution statut) {
        return distributionRepository.findById(id).map(d -> {
            d.setStatut(statut.name());
            return ResponseEntity.ok(ApiResponse.ok("Statut mis à jour", distributionRepository.save(d)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Distribution introuvable avec l'id : " + id)));
    }
}

