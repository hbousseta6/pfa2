package com.example.demo.controller;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.dtos.RegisterRequest;
import com.example.demo.entity.Utilisateur;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final UtilisateurRepository utilisateurRepository;

    /**
     * POST /api/auth/register
     * Crée un nouveau compte utilisateur en base de données.
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Utilisateur>> register(@RequestBody RegisterRequest req) {

        // Vérifier si l'email existe déjà
        if (utilisateurRepository.existsByEmail(req.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Un compte avec cet email existe déjà."));
        }

        // Convertir le rôle String → enum
        RoleUtilisateur role;
        try {
            role = RoleUtilisateur.valueOf(req.getRole());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Rôle invalide : " + req.getRole()));
        }

        // Créer et sauvegarder l'utilisateur
        Utilisateur utilisateur = new Utilisateur();
        utilisateur.setNom(req.getNom());
        utilisateur.setPrenom(req.getPrenom());
        utilisateur.setEmail(req.getEmail());
        utilisateur.setMotDePasse(req.getMotDePasse()); // stocké tel quel pour l'instant
        utilisateur.setTelephone(req.getTelephone());
        utilisateur.setRole(role);
        utilisateur.setEstValide(false); // compte en attente de validation par l'admin

        Utilisateur saved = utilisateurRepository.save(utilisateur);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Compte créé avec succès. En attente de validation.", saved));
    }
}
