package com.example.demo.controller;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.dtos.RegisterRequest;
import com.example.demo.dtos.LoginRequest;
import com.example.demo.entity.*;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import com.example.demo.config.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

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

        // Créer l'instance polymorphique correspondante
        Utilisateur utilisateur;
        switch (role) {
            case DONATEUR:
                Donateur donateur = new Donateur();
                donateur.setTypeOrganisation("PARTICULIER");
                donateur.setAdresse("");
                donateur.setSiret("");
                utilisateur = donateur;
                break;
            case BENEFICIAIRE:
                Beneficiaire beneficiaire = new Beneficiaire();
                beneficiaire.setSituationSociale("Non renseignée");
                beneficiaire.setTailleFamille(1);
                beneficiaire.setScorePriorite(0);
                beneficiaire.setStatut("ACTIF");
                beneficiaire.setAdresse("");
                utilisateur = beneficiaire;
                break;
            case LIVREUR:
                Livreur livreur = new Livreur();
                livreur.setVehicule("Non renseigné");
                livreur.setPermisCategorie("B");
                livreur.setDisponible(true);
                livreur.setPositionActuelle("Non renseignée");
                livreur.setNoteMoyenne(5.0f);
                utilisateur = livreur;
                break;
            case ASSOCIATION:
                Association1 association = new Association1();
                association.setNomAssociation(req.getNom() + " Association");
                association.setNumeroAgrement("AGR-" + System.currentTimeMillis());
                association.setZoneGeographique("Non renseignée");
                association.setAdresse("");
                utilisateur = association;
                break;
            case ADMINISTRATEUR:
                Administrateur1 admin = new Administrateur1();
                admin.setNiveauAcces("STANDARD");
                utilisateur = admin;
                break;
            case BENEVOLE:
                Benevole benevole = new Benevole();
                benevole.setDisponibilite("Semaine");
                benevole.setNbMissionsEffectuees(0);
                benevole.setCompetences(new ArrayList<>());
                utilisateur = benevole;
                break;
            case FOURNISSEUR_STOCKAGE:
                FournisseurStockage fs = new FournisseurStockage();
                fs.setNomEntrepot("Entrepot " + req.getNom());
                fs.setCapaciteTotale(1000.0f);
                fs.setCapaciteDisponible(1000.0f);
                fs.setAdresseEntrepot("");
                utilisateur = fs;
                break;
            default:
                utilisateur = new Utilisateur();
        }

        utilisateur.setNom(req.getNom());
        utilisateur.setPrenom(req.getPrenom());
        utilisateur.setEmail(req.getEmail());
        utilisateur.setMotDePasse(passwordEncoder.encode(req.getMotDePasse())); // Hachage BCrypt
        utilisateur.setTelephone(req.getTelephone());
        utilisateur.setRole(role);
        utilisateur.setVille(req.getVille());
        
        // Par défaut, tous les rôles nécessitent validation SAUF l'ADMINISTRATEUR
        if (role == RoleUtilisateur.ADMINISTRATEUR) {
            utilisateur.setEstValide(true);
        } else {
            utilisateur.setEstValide(false);
        }

        Utilisateur saved = utilisateurRepository.save(utilisateur);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Compte créé avec succès. En attente de validation.", saved));
    }

    /**
     * POST /api/auth/login
     * Authentifie un utilisateur et retourne ses détails.
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Utilisateur>> login(@RequestBody LoginRequest req) {
        return utilisateurRepository.findByEmail(req.getEmail())
                .map(user -> {
                    if (!passwordEncoder.matches(req.getMotDePasse(), user.getMotDePasse())) {
                        // Fallback temporaire et migration automatique pour les anciens mots de passe en clair
                        if (user.getMotDePasse().equals(req.getMotDePasse())) {
                            user.setMotDePasse(passwordEncoder.encode(req.getMotDePasse()));
                            utilisateurRepository.save(user);
                        } else {
                            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                    .body(ApiResponse.<Utilisateur>error("Mot de passe incorrect."));
                        }
                    }
                    if (!user.isEstValide() && user.getRole() != RoleUtilisateur.ADMINISTRATEUR) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(ApiResponse.<Utilisateur>error("Votre compte est en attente de validation par un administrateur."));
                    }
                    String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getId(), user.getNom(), user.getPrenom());
                    user.setToken(token);
                    return ResponseEntity.ok(ApiResponse.ok("Connexion réussie.", user));
                })
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.<Utilisateur>error("Aucun compte trouvé avec cet email.")));
    }
}
