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
import com.example.demo.entity.FournisseurStockage;
import com.example.demo.repository.FournisseurStockageRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/fournisseurs-stockage")
@RequiredArgsConstructor
public class FournisseurStockageController {

    private final FournisseurStockageRepository fournisseurRepository;

    // GET /api/fournisseurs-stockage
    @GetMapping
    public ResponseEntity<ApiResponse<List<FournisseurStockage>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(fournisseurRepository.findAll()));
    }

    // GET /api/fournisseurs-stockage/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FournisseurStockage>> getById(@PathVariable Long id) {
        return fournisseurRepository.findById(id)
                .map(f -> ResponseEntity.ok(ApiResponse.ok(f)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Fournisseur introuvable avec l'id : " + id)));
    }

    // POST /api/fournisseurs-stockage
    @PostMapping
    public ResponseEntity<ApiResponse<FournisseurStockage>> create(@RequestBody FournisseurStockage fournisseur) {
        FournisseurStockage saved = fournisseurRepository.save(fournisseur);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Fournisseur de stockage créé", saved));
    }

    // PUT /api/fournisseurs-stockage/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<FournisseurStockage>> update(
            @PathVariable Long id, @RequestBody FournisseurStockage details) {
        return fournisseurRepository.findById(id).map(f -> {
            f.setNomEntrepot(details.getNomEntrepot());
            f.setCapaciteTotale(details.getCapaciteTotale());
            f.setCapaciteDisponible(details.getCapaciteDisponible());
            f.setAdresseEntrepot(details.getAdresseEntrepot());
            f.setTelephone(details.getTelephone());
            f.setVille(details.getVille());
            return ResponseEntity.ok(ApiResponse.ok("Fournisseur mis à jour", fournisseurRepository.save(f)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Fournisseur introuvable avec l'id : " + id)));
    }

    // DELETE /api/fournisseurs-stockage/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!fournisseurRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Fournisseur introuvable avec l'id : " + id));
        }
        fournisseurRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Fournisseur supprimé", null));
    }

    // GET /api/fournisseurs-stockage/avec-capacite
    @GetMapping("/avec-capacite")
    public ResponseEntity<ApiResponse<List<FournisseurStockage>>> getAvecCapacite() {
        return ResponseEntity.ok(ApiResponse.ok(fournisseurRepository.findFournisseursAvecCapacite()));
    }

    // PATCH /api/fournisseurs-stockage/{id}/capacite
    @PatchMapping("/{id}/capacite")
    public ResponseEntity<ApiResponse<FournisseurStockage>> updateCapacite(
            @PathVariable Long id, @RequestParam Float capaciteDisponible) {
        return fournisseurRepository.findById(id).map(f -> {
            f.setCapaciteDisponible(capaciteDisponible);
            return ResponseEntity.ok(ApiResponse.ok("Capacité mise à jour", fournisseurRepository.save(f)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Fournisseur introuvable avec l'id : " + id)));
    }
}
