package com.example.demo.controller;

import java.time.LocalDateTime;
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
import com.example.demo.entity.Collecte;
import com.example.demo.enums.StatutCollecte;
import com.example.demo.repository.CollecteRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/collectes")
@RequiredArgsConstructor
public class CollecteController {

    private final CollecteRepository collecteRepository;

    // GET /api/collectes
    @GetMapping
    public ResponseEntity<ApiResponse<List<Collecte>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(collecteRepository.findAll()));
    }

    // GET /api/collectes/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Collecte>> getById(@PathVariable Long id) {
        return collecteRepository.findById(id)
                .map(c -> ResponseEntity.ok(ApiResponse.ok(c)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Collecte introuvable avec l'id : " + id)));
    }

    // POST /api/collectes
    @PostMapping
    public ResponseEntity<ApiResponse<Collecte>> create(@RequestBody Collecte collecte) {
        Collecte saved = collecteRepository.save(collecte);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Collecte planifiée", saved));
    }

    // PUT /api/collectes/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Collecte>> update(
            @PathVariable Long id, @RequestBody Collecte details) {
        return collecteRepository.findById(id).map(c -> {
            c.setDatePlanifiee(details.getDatePlanifiee());
            c.setDateReelle(details.getDateReelle());
            c.setStatut(details.getStatut());
            c.setItineraire(details.getItineraire());
            c.setDistanceKm(details.getDistanceKm());
            return ResponseEntity.ok(ApiResponse.ok("Collecte mise à jour", collecteRepository.save(c)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Collecte introuvable avec l'id : " + id)));
    }

    // DELETE /api/collectes/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!collecteRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Collecte introuvable avec l'id : " + id));
        }
        collecteRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Collecte supprimée", null));
    }

    // GET /api/collectes/statut/{statut}
    @GetMapping("/statut/{statut}")
    public ResponseEntity<ApiResponse<List<Collecte>>> getByStatut(@PathVariable StatutCollecte statut) {
        return ResponseEntity.ok(ApiResponse.ok(collecteRepository.findByStatut(statut)));
    }

    // GET /api/collectes/livreur/{livreurId}
    @GetMapping("/livreur/{livreurId}")
    public ResponseEntity<ApiResponse<List<Collecte>>> getByLivreur(@PathVariable Long livreurId) {
        return ResponseEntity.ok(ApiResponse.ok(collecteRepository.findByLivreurId(livreurId)));
    }

    // GET /api/collectes/association/{associationId}
    @GetMapping("/association/{associationId}")
    public ResponseEntity<ApiResponse<List<Collecte>>> getByAssociation(@PathVariable Long associationId) {
        return ResponseEntity.ok(ApiResponse.ok(collecteRepository.findByAssociationId(associationId)));
    }

    // GET /api/collectes/du-jour
    @GetMapping("/du-jour")
    public ResponseEntity<ApiResponse<List<Collecte>>> getCollectesDuJour() {
        return ResponseEntity.ok(ApiResponse.ok(collecteRepository.findCollectesDuJour()));
    }

    // PATCH /api/collectes/{id}/statut
    @PatchMapping("/{id}/statut")
    public ResponseEntity<ApiResponse<Collecte>> updateStatut(
            @PathVariable Long id, @RequestParam StatutCollecte statut) {
        return collecteRepository.findById(id).map(c -> {
            c.setStatut(statut.name());
            if (statut == StatutCollecte.EN_COURS || statut == StatutCollecte.TERMINEE) {
                c.setDateReelle(LocalDateTime.now());
            }
            return ResponseEntity.ok(ApiResponse.ok("Statut mis à jour", collecteRepository.save(c)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Collecte introuvable avec l'id : " + id)));
    }
}

