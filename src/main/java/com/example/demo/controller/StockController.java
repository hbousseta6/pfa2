package com.example.demo.controller;
import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Stock;
import com.example.demo.entity.FournisseurStockage;
import com.example.demo.entity.Utilisateur;
import com.example.demo.repository.StockRepository;
import com.example.demo.repository.FournisseurStockageRepository;
import com.example.demo.service.StockService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/stocks")
@RequiredArgsConstructor
public class StockController {

    private final StockRepository stockRepository;
    private final StockService stockService;
    private final FournisseurStockageRepository fournisseurRepository;

    // GET /api/stocks
    @GetMapping
    public ResponseEntity<ApiResponse<List<Stock>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(stockRepository.findAll()));
    }

    // GET /api/stocks/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Stock>> getById(@PathVariable Long id) {
        return stockRepository.findById(id)
                .map(s -> ResponseEntity.ok(ApiResponse.ok(s)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Stock introuvable avec l'id : " + id)));
    }

    // POST /api/stocks
    @PostMapping
    public ResponseEntity<ApiResponse<Stock>> create(
            @RequestBody Stock stock,
            @AuthenticationPrincipal Utilisateur user) {
        try {
            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Utilisateur non authentifié"));
            }

            // Si c'est un fournisseur de stockage, forcer le fournisseur propriétaire à lui-même
            if (com.example.demo.enums.RoleUtilisateur.FOURNISSEUR_STOCKAGE.equals(user.getRole())) {
                FournisseurStockage fs = fournisseurRepository.findById(user.getId())
                        .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Fournisseur de stockage introuvable"));
                stock.setFournisseur(fs);
            }

            Stock saved = stockService.saveStock(stock);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.ok("Stock créé", saved));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // PUT /api/stocks/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Stock>> update(
            @PathVariable Long id, 
            @RequestBody Stock details,
            @AuthenticationPrincipal Utilisateur user) {
        try {
            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Utilisateur non authentifié"));
            }

            Stock stock = stockRepository.findById(id)
                    .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Stock introuvable"));

            // Permettre si Admin ou le fournisseur propriétaire
            boolean authorized = com.example.demo.enums.RoleUtilisateur.ADMINISTRATEUR.equals(user.getRole()) ||
                    (com.example.demo.enums.RoleUtilisateur.FOURNISSEUR_STOCKAGE.equals(user.getRole()) &&
                            stock.getFournisseur() != null && stock.getFournisseur().getId().equals(user.getId()));

            if (!authorized) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Vous n'êtes pas autorisé à modifier ce stock"));
            }

            Stock updated = stockService.updateStock(id, details);
            return ResponseEntity.ok(ApiResponse.ok("Stock mis à jour", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // DELETE /api/stocks/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal Utilisateur user) {
        try {
            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Utilisateur non authentifié"));
            }

            Stock stock = stockRepository.findById(id)
                    .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Stock introuvable"));

            // Permettre si Admin ou le fournisseur propriétaire
            boolean authorized = com.example.demo.enums.RoleUtilisateur.ADMINISTRATEUR.equals(user.getRole()) ||
                    (com.example.demo.enums.RoleUtilisateur.FOURNISSEUR_STOCKAGE.equals(user.getRole()) &&
                            stock.getFournisseur() != null && stock.getFournisseur().getId().equals(user.getId()));

            if (!authorized) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Vous n'êtes pas autorisé à supprimer ce stock"));
            }

            stockService.deleteStock(id);
            return ResponseEntity.ok(ApiResponse.ok("Stock supprimé", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // GET /api/stocks/alertes
    @GetMapping("/alertes")
    public ResponseEntity<ApiResponse<List<Stock>>> getStocksEnAlerte() {
        return ResponseEntity.ok(ApiResponse.ok(stockRepository.findStocksEnAlerte()));
    }

    // GET /api/stocks/categorie/{categorie}
    @GetMapping("/categorie/{categorie}")
    public ResponseEntity<ApiResponse<List<Stock>>> getByCategorie(@PathVariable String categorie) {
        return ResponseEntity.ok(ApiResponse.ok(stockRepository.findByCategorie(categorie)));
    }

    // GET /api/stocks/fournisseur/{fournisseurId}
    @GetMapping("/fournisseur/{fournisseurId}")
    public ResponseEntity<ApiResponse<List<Stock>>> getByFournisseur(@PathVariable Long fournisseurId) {
        return ResponseEntity.ok(ApiResponse.ok(stockRepository.findByFournisseurId(fournisseurId)));
    }

    // PATCH /api/stocks/{id}/quantite
    @PatchMapping("/{id}/quantite")
    public ResponseEntity<ApiResponse<Stock>> updateQuantite(
            @PathVariable Long id, 
            @RequestParam Float quantite,
            @AuthenticationPrincipal Utilisateur user) {
        try {
            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Utilisateur non authentifié"));
            }

            Stock stock = stockRepository.findById(id)
                    .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Stock introuvable"));

            // Permettre si Admin ou le fournisseur propriétaire
            boolean authorized = com.example.demo.enums.RoleUtilisateur.ADMINISTRATEUR.equals(user.getRole()) ||
                    (com.example.demo.enums.RoleUtilisateur.FOURNISSEUR_STOCKAGE.equals(user.getRole()) &&
                            stock.getFournisseur() != null && stock.getFournisseur().getId().equals(user.getId()));

            if (!authorized) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Vous n'êtes pas autorisé à modifier ce stock"));
            }

            Stock updated = stockService.updateQuantiteStock(id, quantite);
            return ResponseEntity.ok(ApiResponse.ok("Quantité mise à jour", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
