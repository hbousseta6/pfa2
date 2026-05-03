package com.example.demo.controller;
import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Association1;
import com.example.demo.repository.AssociationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/associations")
@RequiredArgsConstructor
public class AssociationController {

    private final AssociationRepository associationRepository;

    // GET /api/associations
    @GetMapping
    public ResponseEntity<ApiResponse<List<Association1>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(associationRepository.findAll()));
    }

    // GET /api/associations/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Association1>> getById(@PathVariable Long id) {
        return associationRepository.findById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Association introuvable avec l'id : " + id)));
    }

    // POST /api/associations
    @PostMapping
    public ResponseEntity<ApiResponse<Association1>> create(@RequestBody Association1 association) {
        if (association.getNumeroAgrement() != null &&
                associationRepository.existsByNumeroAgrement(association.getNumeroAgrement())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Numéro d'agrément déjà enregistré"));
        }
        Association1 saved = associationRepository.save(association);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Association créée", saved));
    }

    // PUT /api/associations/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Association1>> update(
            @PathVariable Long id, @RequestBody Association1 details) {
        return associationRepository.findById(id).map(a -> {
            a.setNom(details.getNom());
            a.setPrenom(details.getPrenom());
            a.setTelephone(details.getTelephone());
            a.setAdresse(details.getAdresse());
            a.setNomAssociation(details.getNomAssociation());
            a.setZoneGeographique(details.getZoneGeographique());
            return ResponseEntity.ok(ApiResponse.ok("Association mise à jour", associationRepository.save(a)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Association introuvable avec l'id : " + id)));
    }

    // DELETE /api/associations/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!associationRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Association introuvable avec l'id : " + id));
        }
        associationRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Association supprimée", null));
    }

    // GET /api/associations/zone?zone=Rabat
    @GetMapping("/zone")
    public ResponseEntity<ApiResponse<List<Association1>>> getByZone(@RequestParam String zone) {
        return ResponseEntity.ok(ApiResponse.ok(
                associationRepository.findByZoneGeographiqueContainingIgnoreCase(zone)));
    }
}

