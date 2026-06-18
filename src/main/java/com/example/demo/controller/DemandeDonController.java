package com.example.demo.controller;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.DemandeDon;
import com.example.demo.service.DemandeDonService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/demandes")
@RequiredArgsConstructor
public class DemandeDonController {

    private final DemandeDonService demandeDonService;

    // GET /api/demandes
    @GetMapping
    public ResponseEntity<ApiResponse<List<DemandeDon>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(demandeDonService.getAll()));
    }

    // GET /api/demandes/beneficiaire/{beneficiaireId}
    @GetMapping("/beneficiaire/{beneficiaireId}")
    public ResponseEntity<ApiResponse<List<DemandeDon>>> getByBeneficiaire(@PathVariable Long beneficiaireId) {
        return ResponseEntity.ok(ApiResponse.ok(demandeDonService.getByBeneficiaire(beneficiaireId)));
    }

    // GET /api/demandes/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DemandeDon>> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(demandeDonService.getById(id)));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/demandes
    @PostMapping
    public ResponseEntity<ApiResponse<DemandeDon>> create(@RequestBody DemandeDon demande) {
        try {
            DemandeDon saved = demandeDonService.create(demande);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.ok("Demande de don créée avec succès et stock réservé.", saved));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // PUT /api/demandes/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<DemandeDon>> update(@PathVariable Long id, @RequestBody DemandeDon details) {
        try {
            DemandeDon updated = demandeDonService.update(id, details);
            return ResponseEntity.ok(ApiResponse.ok("Demande mise à jour avec succès.", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // PATCH /api/demandes/{id}/statut
    @PatchMapping("/{id}/statut")
    public ResponseEntity<ApiResponse<DemandeDon>> updateStatut(@PathVariable Long id, @RequestParam String statut) {
        try {
            DemandeDon saved;
            if ("ACCEPTEE".equalsIgnoreCase(statut)) {
                saved = demandeDonService.accepterDemande(id);
            } else if ("REFUSEE".equalsIgnoreCase(statut)) {
                saved = demandeDonService.refuserDemande(id);
            } else {
                saved = demandeDonService.changerStatut(id, statut);
            }
            return ResponseEntity.ok(ApiResponse.ok("Statut de la demande mis à jour.", saved));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // DELETE /api/demandes/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        try {
            demandeDonService.delete(id);
            return ResponseEntity.ok(ApiResponse.ok("Demande supprimée avec succès.", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
