package com.example.demo.controller;
import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Donateur;
import com.example.demo.repository.DonateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donateurs")
@RequiredArgsConstructor
public class DonateurController {

    private final DonateurRepository donateurRepository;

    // GET /api/donateurs
    @GetMapping
    public ResponseEntity<ApiResponse<List<Donateur>>> getAllDonateurs() {
        return ResponseEntity.ok(ApiResponse.ok(donateurRepository.findAll()));
    }

    // GET /api/donateurs/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Donateur>> getDonateurById(@PathVariable Long id) {
        return donateurRepository.findById(id)
                .map(d -> ResponseEntity.ok(ApiResponse.ok(d)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Donateur introuvable avec l'id : " + id)));
    }

    // POST /api/donateurs
    @PostMapping
    public ResponseEntity<ApiResponse<Donateur>> createDonateur(@RequestBody Donateur donateur) {
        if (donateurRepository.findByEmail(donateur.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email déjà utilisé : " + donateur.getEmail()));
        }
        Donateur saved = donateurRepository.save(donateur);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Compte donateur créé", saved));
    }

    // PUT /api/donateurs/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Donateur>> updateDonateur(
            @PathVariable Long id, @RequestBody Donateur details) {
        return donateurRepository.findById(id).map(d -> {
            d.setNom(details.getNom());
            d.setPrenom(details.getPrenom());
            d.setTelephone(details.getTelephone());
            d.setAdresse(details.getAdresse());
            d.setTypeOrganisation(details.getTypeOrganisation());
            d.setSiret(details.getSiret());
            return ResponseEntity.ok(ApiResponse.ok("Donateur mis à jour", donateurRepository.save(d)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Donateur introuvable avec l'id : " + id)));
    }

    // DELETE /api/donateurs/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteDonateur(@PathVariable Long id) {
        if (!donateurRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Donateur introuvable avec l'id : " + id));
        }
        donateurRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Donateur supprimé", null));
    }

    // GET /api/donateurs/actifs
    @GetMapping("/actifs")
    public ResponseEntity<ApiResponse<List<Donateur>>> getDonateursActifs() {
        return ResponseEntity.ok(ApiResponse.ok(donateurRepository.findDonateursAvecDonsPublies()));
    }
}

