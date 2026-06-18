package com.example.demo.controller;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Collecte;
import com.example.demo.entity.DemandeAideLivreur;
import com.example.demo.service.LogistiqueService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/logistique")
@RequiredArgsConstructor
public class LogistiqueController {

    private final LogistiqueService logistiqueService;

    // GET /api/logistique/collectes-ville?ville={ville}
    @GetMapping("/collectes-ville")
    public ResponseEntity<ApiResponse<List<Collecte>>> getCollectesParVille(@RequestParam String ville) {
        List<Collecte> collectes = logistiqueService.getCollectesParVille(ville);
        return ResponseEntity.ok(ApiResponse.ok("Collectes de la ville " + ville, collectes));
    }

    // POST /api/logistique/collectes/{id}/assigner?livreurId={livreurId}
    @PostMapping("/collectes/{id}/assigner")
    public ResponseEntity<ApiResponse<Collecte>> assignerLivreur(
            @PathVariable Long id,
            @RequestParam Long livreurId) {
        try {
            Collecte collecte = logistiqueService.assignerLivreur(id, livreurId);
            return ResponseEntity.ok(ApiResponse.ok("Livreur assigné à la collecte avec succès.", collecte));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/logistique/demande-aide
    @PostMapping("/demande-aide")
    public ResponseEntity<ApiResponse<DemandeAideLivreur>> demanderAide(
            @RequestParam(required = false) Long livreurId,
            @RequestParam(required = false) Long collecteId,
            @RequestParam(required = false) Long donId,
            @RequestBody(required = false) DemandeAideRequest body) {
        
        Long finalLivreurId = livreurId;
        Long finalCollecteId = collecteId;
        
        if (body != null) {
            if (finalLivreurId == null) finalLivreurId = body.getLivreurId();
            if (finalCollecteId == null) finalCollecteId = body.getCollecteId();
        }
        
        if (finalLivreurId == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("livreurId est obligatoire."));
        }
        
        try {
            DemandeAideLivreur demande;
            if (finalCollecteId != null) {
                demande = logistiqueService.demanderAide(finalLivreurId, finalCollecteId);
            } else if (donId != null) {
                demande = logistiqueService.demanderAideParDon(finalLivreurId, donId);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("collecteId ou donId est obligatoire."));
            }
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.ok("Demande d'aide créée avec succès", demande));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // GET /api/logistique/aide-disponibles?ville={ville}
    @GetMapping("/aide-disponibles")
    public ResponseEntity<ApiResponse<List<DemandeAideLivreur>>> getDemandesAideParVille(@RequestParam String ville) {
        List<DemandeAideLivreur> demandes = logistiqueService.getDemandesAideParVille(ville);
        return ResponseEntity.ok(ApiResponse.ok("Demandes d'aide disponibles pour la ville " + ville, demandes));
    }

    // POST /api/logistique/aide/{id}/accepter?benevoleId={benevoleId}
    @PostMapping("/aide/{id}/accepter")
    public ResponseEntity<ApiResponse<DemandeAideLivreur>> accepterAide(
            @PathVariable Long id,
            @RequestParam Long benevoleId) {
        try {
            DemandeAideLivreur demande = logistiqueService.accepterAide(id, benevoleId);
            return ResponseEntity.ok(ApiResponse.ok("Demande d'aide acceptée avec succès", demande));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/logistique/collectes/{id}/scan-donateur
    @PostMapping("/collectes/{id}/scan-donateur")
    public ResponseEntity<ApiResponse<Collecte>> scanQrDonateur(@PathVariable Long id) {
        try {
            Collecte collecte = logistiqueService.scanQrDonateur(id);
            return ResponseEntity.ok(ApiResponse.ok("QR Code donateur scanné avec succès. Responsabilité transférée au livreur.", collecte));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/logistique/collectes/{id}/scan-fournisseur?dlcValidees={dlcValidees}
    @PostMapping("/collectes/{id}/scan-fournisseur")
    public ResponseEntity<ApiResponse<Collecte>> scanQrFournisseur(
            @PathVariable Long id,
            @RequestParam boolean dlcValidees) {
        try {
            Collecte collecte = logistiqueService.scanQrFournisseur(id, dlcValidees);
            String msg = dlcValidees ? 
                    "QR Code fournisseur scanné et DLC validées. Don livré et mis en stock." : 
                    "Don refusé lors du contrôle des DLC / de la qualité.";
            return ResponseEntity.ok(ApiResponse.ok(msg, collecte));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @Data
    public static class DemandeAideRequest {
        private Long livreurId;
        private Long collecteId;
    }
}
