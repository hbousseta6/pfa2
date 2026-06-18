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
import com.example.demo.entity.Don;
import com.example.demo.enums.StatutDon;
import com.example.demo.repository.DonRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.example.demo.entity.Utilisateur;

import lombok.RequiredArgsConstructor;
//@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/dons")
@RequiredArgsConstructor
public class DonController {

    private final com.example.demo.service.DonService donService;
    private final DonRepository donRepository;

    // GET /api/dons
    @GetMapping
    public ResponseEntity<ApiResponse<List<Don>>> getAllDons() {
        return ResponseEntity.ok(ApiResponse.ok(donService.getAll()));
    }

    // GET /api/dons/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Don>> getDonById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(donService.getById(id)));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/dons/{id}/examiner
    @PostMapping("/{id}/examiner")
    public ResponseEntity<ApiResponse<Don>> examinerDon(
            @PathVariable Long id,
            @RequestParam boolean accepter,
            @RequestParam(required = false) String raisonRefus) {
        try {
            Don don = donService.examinerDon(id, accepter, raisonRefus);
            return ResponseEntity.ok(ApiResponse.ok("Don traité avec succès", don));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/dons
    @PostMapping
    public ResponseEntity<ApiResponse<Don>> createDon(
            @RequestBody Don don,
            @AuthenticationPrincipal Utilisateur user) {
        try {
            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Utilisateur non authentifié"));
            }
            Long donateurId = user.getId();
            if (com.example.demo.enums.RoleUtilisateur.ADMINISTRATEUR.equals(user.getRole()) && don.getDonateur() != null) {
                donateurId = don.getDonateur().getId();
            }
            Don saved = donService.publier(don, donateurId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.ok("Don créé", saved));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // PUT /api/dons/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Don>> updateDon(
            @PathVariable Long id,
            @RequestBody Don donDetails) {

        return donRepository.findById(id).map(don -> {

            don.setTitre(donDetails.getTitre());
            don.setCategorie(donDetails.getCategorie());
            don.setQuantite(donDetails.getQuantite());
            don.setUnite(donDetails.getUnite());
            don.setDescription(donDetails.getDescription());
            don.setAdresseCollecte(donDetails.getAdresseCollecte());
            don.setVille(donDetails.getVille());
            don.setStatut(donDetails.getStatut());
            don.setDonateur(donDetails.getDonateur());

            Don updated = donRepository.save(don);

            return ResponseEntity.ok(ApiResponse.ok("Don mis à jour", updated));

        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Don introuvable avec l'id : " + id)));
    }

    // DELETE /api/dons/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteDon(@PathVariable Long id) {

        if (!donRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Don introuvable avec l'id : " + id));
        }

        donRepository.deleteById(id);

        return ResponseEntity.ok(ApiResponse.ok("Don supprimé", null));
    }

    // PATCH /api/dons/{id}/statut?statut=DISPONIBLE
    @PatchMapping("/{id}/statut")
    public ResponseEntity<ApiResponse<Don>> updateStatut(
            @PathVariable Long id,
            @RequestParam StatutDon statut) {
        try {
            Don updated = donService.changerStatut(id, statut);
            return ResponseEntity.ok(ApiResponse.ok("Statut du don mis à jour", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // GET /api/dons/donateur/{donateurId}
    @GetMapping("/donateur/{donateurId}")
    public ResponseEntity<ApiResponse<List<Don>>> getDonsByDonateur(@PathVariable Long donateurId) {
        return ResponseEntity.ok(ApiResponse.ok(donRepository.findByDonateurId(donateurId)));
    }
}