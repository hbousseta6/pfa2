package com.example.demo.controller;
import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Administrateur1;
import com.example.demo.entity.Utilisateur;
import com.example.demo.repository.AdministrateurRepository1;
import com.example.demo.repository.UtilisateurRepository;
import com.example.demo.service.AdministrateurService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/administrateurs")
@RequiredArgsConstructor
public class AdministrateurController {

    private final AdministrateurRepository1 administrateurRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final AdministrateurService administrateurService;

    // GET /api/administrateurs
    @GetMapping
    public ResponseEntity<ApiResponse<List<Administrateur1>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(administrateurRepository.findAll()));
    }

    // GET /api/administrateurs/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Administrateur1>> getById(@PathVariable Long id) {
        return administrateurRepository.findById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Administrateur introuvable avec l'id : " + id)));
    }

    // POST /api/administrateurs
    @PostMapping
    public ResponseEntity<ApiResponse<Administrateur1>> create(@RequestBody Administrateur1 admin) {
        Administrateur1 saved = administrateurRepository.save(admin);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Administrateur créé", saved));
    }

    // PUT /api/administrateurs/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Administrateur1>> update(
            @PathVariable Long id, @RequestBody Administrateur1 details) {
        return administrateurRepository.findById(id).map(a -> {
            a.setNom(details.getNom());
            a.setPrenom(details.getPrenom());
            a.setTelephone(details.getTelephone());
            a.setNiveauAcces(details.getNiveauAcces());
            return ResponseEntity.ok(ApiResponse.ok("Administrateur mis à jour", administrateurRepository.save(a)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Administrateur introuvable avec l'id : " + id)));
    }

    // DELETE /api/administrateurs/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!administrateurRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Administrateur introuvable avec l'id : " + id));
        }
        administrateurRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Administrateur supprimé", null));
    }

    // PATCH /api/administrateurs/valider-compte/{userId}
    @PatchMapping("/valider-compte/{userId}")
    public ResponseEntity<ApiResponse<Utilisateur>> validerCompte(@PathVariable Long userId) {
        try {
            Utilisateur updated = administrateurService.validerCompte(userId);
            return ResponseEntity.ok(ApiResponse.ok("Compte validé avec succès", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // GET /api/administrateurs/comptes-en-attente
    @GetMapping("/comptes-en-attente")
    public ResponseEntity<ApiResponse<List<Utilisateur>>> getComptesEnAttente() {
        List<Utilisateur> enAttente = utilisateurRepository.findByEstValide(false);
        return ResponseEntity.ok(ApiResponse.ok(enAttente));
    }

    // GET /api/administrateurs/utilisateurs
    @GetMapping("/utilisateurs")
    public ResponseEntity<ApiResponse<List<Utilisateur>>> getAllUtilisateurs() {
        return ResponseEntity.ok(ApiResponse.ok(utilisateurRepository.findAll()));
    }

    // PUT /api/administrateurs/utilisateurs/{id}
    @PutMapping("/utilisateurs/{id}")
    public ResponseEntity<ApiResponse<Utilisateur>> updateUtilisateur(
            @PathVariable Long id, @RequestBody Utilisateur details) {
        return utilisateurRepository.findById(id).map(u -> {
            u.setNom(details.getNom());
            u.setPrenom(details.getPrenom());
            u.setEmail(details.getEmail());
            u.setTelephone(details.getTelephone());
            u.setRole(details.getRole());
            u.setEstValide(details.isEstValide());
            return ResponseEntity.ok(ApiResponse.ok("Utilisateur mis à jour", utilisateurRepository.save(u)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Utilisateur introuvable avec l'id : " + id)));
    }

    // PATCH /api/administrateurs/bloquer-compte/{userId}
    @PatchMapping("/bloquer-compte/{userId}")
    public ResponseEntity<ApiResponse<Utilisateur>> bloquerCompte(@PathVariable Long userId) {
        try {
            Utilisateur updated = administrateurService.bloquerCompte(userId);
            return ResponseEntity.ok(ApiResponse.ok("Compte bloqué/suspendu avec succès", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // DELETE /api/administrateurs/utilisateurs/{userId}
    @DeleteMapping("/utilisateurs/{userId}")
    public ResponseEntity<ApiResponse<Void>> deleteUtilisateur(@PathVariable Long userId) {
        if (!utilisateurRepository.existsById(userId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Utilisateur introuvable avec l'id : " + userId));
        }
        utilisateurRepository.deleteById(userId);
        return ResponseEntity.ok(ApiResponse.ok("Utilisateur supprimé", null));
    }
}

