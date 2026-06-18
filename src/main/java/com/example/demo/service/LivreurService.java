package com.example.demo.service;
import com.example.demo.entity.Livreur;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.LivreurRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.util.List;
 
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class LivreurService {
 
    private final LivreurRepository livreurRepository;
    private final PasswordEncoder passwordEncoder;
 
    public List<Livreur> getAll() {
        return livreurRepository.findAll();
    }
 
    public Livreur getById(Long id) {
        return livreurRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Livreur introuvable avec l'id : " + id));
    }
 
    public List<Livreur> getDisponibles() {
        return livreurRepository.findLivreursDisponiblesParNote();
    }
 
    @Transactional
    public Livreur inscrire(Livreur livreur) {
        if (livreur.getMotDePasse() != null) {
            livreur.setMotDePasse(passwordEncoder.encode(livreur.getMotDePasse()));
        }
        livreur.setRole(RoleUtilisateur.LIVREUR);
        livreur.setEstValide(false);
        livreur.setDisponible(true);
        livreur.setNbMissionsEffectuees(0);
        return livreurRepository.save(livreur);
    }
 
    @Transactional
    public Livreur update(Long id, Livreur details) {
        Livreur l = getById(id);
        l.setNom(details.getNom());
        l.setPrenom(details.getPrenom());
        l.setTelephone(details.getTelephone());
        l.setVehicule(details.getVehicule());
        l.setPermisCategorie(details.getPermisCategorie());
        return livreurRepository.save(l);
    }
 
    @Transactional
    public Livreur updateDisponibilite(Long id, Boolean disponible) {
        Livreur l = getById(id);
        l.setDisponible(disponible);
        return livreurRepository.save(l);
    }
 
    @Transactional
    public Livreur updatePosition(Long id, String position) {
        Livreur l = getById(id);
        l.setPositionActuelle(position);
        return livreurRepository.save(l);
    }
 
    @Transactional
    public Livreur updateNote(Long id, Float note) {
        if (note < 0 || note > 5) {
            throw new IllegalArgumentException("La note doit être entre 0 et 5");
        }
        Livreur l = getById(id);
        l.setNoteMoyenne(note);
        return livreurRepository.save(l);
    }
 
    @Transactional
    public Livreur incrementerMissions(Long id) {
        Livreur l = getById(id);
        if (l.getNbMissionsEffectuees() == null) {
            l.setNbMissionsEffectuees(0);
        }
        l.setNbMissionsEffectuees(l.getNbMissionsEffectuees() + 1);
        return livreurRepository.save(l);
    }
 
    @Transactional
    public void supprimer(Long id) {
        if (!livreurRepository.existsById(id)) {
            throw new EntityNotFoundException("Livreur introuvable avec l'id : " + id);
        }
        livreurRepository.deleteById(id);
    }
}