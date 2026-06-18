package com.example.demo.controller;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Benevole;
import com.example.demo.repository.BenevoleRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/benevoles")
@RequiredArgsConstructor
public class BenevoleController {

    private final BenevoleRepository benevoleRepository;

    // GET /api/benevoles
    @GetMapping
    public ResponseEntity<ApiResponse<List<Benevole>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(benevoleRepository.findAll()));
    }

    // GET /api/benevoles/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Benevole>> getById(@PathVariable Long id) {
        return benevoleRepository.findById(id)
                .map(b -> ResponseEntity.ok(ApiResponse.ok(b)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Bénévole introuvable avec l'id : " + id)));
    }

    // POST /api/benevoles
    @PostMapping
    public ResponseEntity<ApiResponse<Benevole>> create(@RequestBody Benevole benevole) {
        Benevole saved = benevoleRepository.save(benevole);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Bénévole enregistré", saved));
    }

    // PUT /api/benevoles/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Benevole>> update(
            @PathVariable Long id, @RequestBody Benevole details) {
        return benevoleRepository.findById(id).map(b -> {
            b.setNom(details.getNom());
            b.setPrenom(details.getPrenom());
            b.setTelephone(details.getTelephone());
            b.setDisponibilite(details.getDisponibilite());
            b.setCompetences(details.getCompetences());
            b.setVille(details.getVille());
            return ResponseEntity.ok(ApiResponse.ok("Bénévole mis à jour", benevoleRepository.save(b)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Bénévole introuvable avec l'id : " + id)));
    }

    // DELETE /api/benevoles/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!benevoleRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Bénévole introuvable avec l'id : " + id));
        }
        benevoleRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Bénévole supprimé", null));
    }

    // GET /api/benevoles/competence/{competence}
    @GetMapping("/competence/{competence}")
    public ResponseEntity<ApiResponse<List<Benevole>>> getByCompetence(@PathVariable String competence) {
        return ResponseEntity.ok(ApiResponse.ok(benevoleRepository.findByCompetence(competence)));
    }

    // GET /api/benevoles/disponibles
    @GetMapping("/disponibles")
    public ResponseEntity<ApiResponse<List<Benevole>>> getDisponibles(@RequestParam String disponibilite) {
        return ResponseEntity.ok(ApiResponse.ok(benevoleRepository.findByDisponibilite(disponibilite)));
    }

    // GET /api/benevoles/top
    @GetMapping("/top")
    public ResponseEntity<ApiResponse<List<Benevole>>> getTopBenevoles() {
        return ResponseEntity.ok(ApiResponse.ok(
                benevoleRepository.findAllByOrderByNbMissionsEffectueesDesc()));
    }
}

