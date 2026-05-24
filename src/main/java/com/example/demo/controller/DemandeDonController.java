package com.example.demo.controller;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.DemandeDon;
import com.example.demo.entity.Utilisateur;
import com.example.demo.repository.DemandeDonRepository;
import com.example.demo.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/demandes")
@RequiredArgsConstructor
public class DemandeDonController {

    private final DemandeDonRepository demandeDonRepository;
    private final UtilisateurRepository utilisateurRepository;

    // GET /api/demandes
    @GetMapping
    public ResponseEntity<ApiResponse<List<DemandeDon>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(demandeDonRepository.findAll()));
    }

    // GET /api/demandes/beneficiaire/{beneficiaireId}
    @GetMapping("/beneficiaire/{beneficiaireId}")
    public ResponseEntity<ApiResponse<List<DemandeDon>>> getByBeneficiaire(@PathVariable Long beneficiaireId) {
        return ResponseEntity.ok(ApiResponse.ok(demandeDonRepository.findByBeneficiaireId(beneficiaireId)));
    }

    // GET /api/demandes/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DemandeDon>> getById(@PathVariable Long id) {
        return demandeDonRepository.findById(id)
                .map(d -> ResponseEntity.ok(ApiResponse.ok(d)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Demande introuvable avec l'id : " + id)));
    }

    // POST /api/demandes
    @PostMapping
    public ResponseEntity<ApiResponse<DemandeDon>> create(@RequestBody DemandeDon demande) {
        if (demande.getBeneficiaire() == null || demande.getBeneficiaire().getId() == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Bénéficiaire manquant ou non valide."));
        }
        
        Utilisateur beneficiaire = utilisateurRepository.findById(demande.getBeneficiaire().getId())
                .orElseThrow(() -> new IllegalArgumentException("Bénéficiaire introuvable."));
        
        demande.setBeneficiaire(beneficiaire);
        demande.setStatut("EN_ATTENTE");
        
        DemandeDon saved = demandeDonRepository.save(demande);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Demande de don créée avec succès.", saved));
    }

    // PUT /api/demandes/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<DemandeDon>> update(@PathVariable Long id, @RequestBody DemandeDon details) {
        return demandeDonRepository.findById(id).map(d -> {
            d.setTitre(details.getTitre());
            d.setDescription(details.getDescription());
            d.setCategorie(details.getCategorie());
            d.setQuantite(details.getQuantite());
            d.setUnite(details.getUnite());
            d.setAdresseLivraison(details.getAdresseLivraison());
            return ResponseEntity.ok(ApiResponse.ok("Demande mise à jour avec succès.", demandeDonRepository.save(d)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Demande introuvable avec l'id : " + id)));
    }

    // PATCH /api/demandes/{id}/statut
    @PatchMapping("/{id}/statut")
    public ResponseEntity<ApiResponse<DemandeDon>> updateStatut(@PathVariable Long id, @RequestParam String statut) {
        return demandeDonRepository.findById(id).map(d -> {
            d.setStatut(statut);
            return ResponseEntity.ok(ApiResponse.ok("Statut de la demande mis à jour.", demandeDonRepository.save(d)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Demande introuvable avec l'id : " + id)));
    }

    // DELETE /api/demandes/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!demandeDonRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Demande introuvable avec l'id : " + id));
        }
        demandeDonRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Demande supprimée avec succès.", null));
    }
}
