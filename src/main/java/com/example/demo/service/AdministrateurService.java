package com.example.demo.service;

import com.example.demo.entity.Administrateur1;
import com.example.demo.entity.Utilisateur;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.AdministrateurRepository1;
import com.example.demo.repository.UtilisateurRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.util.List;
 
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdministrateurService {
 
    private final AdministrateurRepository1 administrateurRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;
 
    public List<Administrateur1> getAll() {
        return administrateurRepository.findAll();
    }
 
    public Administrateur1 getById(Long id) {
        return administrateurRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Administrateur introuvable avec l'id : " + id));
    }
 
    public List<Utilisateur> getComptesEnAttente() {
        return utilisateurRepository.findByEstValide(false);
    }
 
    @Transactional
    public Administrateur1 creer(Administrateur1 admin) {
        admin.setMotDePasse(passwordEncoder.encode(admin.getMotDePasse()));
        admin.setRole(RoleUtilisateur.ADMINISTRATEUR);
        admin.setEstValide(true);
        return administrateurRepository.save(admin);
    }
 
    @Transactional
    public Utilisateur validerCompte(Long userId) {
        Utilisateur utilisateur = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur introuvable avec l'id : " + userId));
        utilisateur.setEstValide(true);
        Utilisateur updated = utilisateurRepository.save(utilisateur);
 
        // Notifier l'utilisateur que son compte est validé
        notificationService.createNotification(
                userId,
                "VALIDATION_COMPTE",
                "Votre compte a été validé. Vous pouvez maintenant vous connecter."
        );
        return updated;
    }

    @Transactional
    public Utilisateur bloquerCompte(Long userId) {
        Utilisateur utilisateur = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur introuvable avec l'id : " + userId));
        utilisateur.setEstValide(false);
        Utilisateur updated = utilisateurRepository.save(utilisateur);

        // Notifier l'utilisateur que son compte est bloqué/suspendu
        notificationService.createNotification(
                userId,
                "SUSPENSION_COMPTE",
                "Votre compte a été suspendu."
        );
        return updated;
    }
 
    @Transactional
    public Administrateur1 update(Long id, Administrateur1 details) {
        Administrateur1 admin = getById(id);
        admin.setNom(details.getNom());
        admin.setPrenom(details.getPrenom());
        admin.setTelephone(details.getTelephone());
        admin.setNiveauAcces(details.getNiveauAcces());
        return administrateurRepository.save(admin);
    }
 
    @Transactional
    public void supprimer(Long id) {
        if (!administrateurRepository.existsById(id)) {
            throw new EntityNotFoundException("Administrateur introuvable avec l'id : " + id);
        }
        administrateurRepository.deleteById(id);
    }
}
