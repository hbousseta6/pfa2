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
import com.example.demo.entity.Livreur;
import com.example.demo.repository.LivreurRepository;
import com.example.demo.entity.*;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/livreurs")
@RequiredArgsConstructor
public class LivreurController {

    private final LivreurRepository livreurRepository;

    // GET /api/livreurs
    @GetMapping
    public ResponseEntity<ApiResponse<List<Livreur>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(livreurRepository.findAll()));
    }

    // GET /api/livreurs/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Livreur>> getById(@PathVariable Long id) {
        return livreurRepository.findById(id)
                .map(l -> ResponseEntity.ok(ApiResponse.ok(l)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Livreur introuvable avec l'id : " + id)));
    }

    // POST /api/livreurs
    @PostMapping
    public ResponseEntity<ApiResponse<Livreur>> create(@RequestBody Livreur livreur) {
        Livreur saved = livreurRepository.save(livreur);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Livreur enregistré", saved));
    }

    // PUT /api/livreurs/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Livreur>> update(
            @PathVariable Long id, @RequestBody Livreur details) {
        return livreurRepository.findById(id).map(l -> {
            l.setNom(details.getNom());
            l.setPrenom(details.getPrenom());
            l.setTelephone(details.getTelephone());
            l.setVehicule(details.getVehicule());
            l.setPermisCategorie(details.getPermisCategorie());
            l.setPositionActuelle(details.getPositionActuelle());
            l.setVille(details.getVille());
            return ResponseEntity.ok(ApiResponse.ok("Livreur mis à jour", livreurRepository.save(l)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Livreur introuvable avec l'id : " + id)));
    }

    // DELETE /api/livreurs/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!livreurRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Livreur introuvable avec l'id : " + id));
        }
        livreurRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Livreur supprimé", null));
    }

    // GET /api/livreurs/disponibles
    @GetMapping("/disponibles")
    public ResponseEntity<ApiResponse<List<Livreur>>> getDisponibles() {
        return ResponseEntity.ok(ApiResponse.ok(
                livreurRepository.findLivreursDisponiblesParNote()));
    }

    // PATCH /api/livreurs/{id}/disponibilite
    @PatchMapping("/{id}/disponibilite")
    public ResponseEntity<ApiResponse<Livreur>> updateDisponibilite(
            @PathVariable Long id, @RequestParam Boolean disponible) {
        return livreurRepository.findById(id).map(l -> {
            l.setDisponible(disponible);
            return ResponseEntity.ok(ApiResponse.ok("Disponibilité mise à jour", livreurRepository.save(l)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Livreur introuvable avec l'id : " + id)));
    }

    // PATCH /api/livreurs/{id}/position
    @PatchMapping("/{id}/position")
    public ResponseEntity<ApiResponse<Livreur>> updatePosition(
            @PathVariable Long id, @RequestParam String position) {
        return livreurRepository.findById(id).map(l -> {
            l.setPositionActuelle(position);
            return ResponseEntity.ok(ApiResponse.ok("Position mise à jour", livreurRepository.save(l)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Livreur introuvable avec l'id : " + id)));
    }

    // PATCH /api/livreurs/{id}/note
    @PatchMapping("/{id}/note")
    public ResponseEntity<ApiResponse<Livreur>> updateNote(
            @PathVariable Long id, @RequestParam Float note) {
        return livreurRepository.findById(id).map(l -> {
            l.setNoteMoyenne(note);
            return ResponseEntity.ok(ApiResponse.ok("Note mise à jour", livreurRepository.save(l)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Livreur introuvable avec l'id : " + id)));
    }
}
