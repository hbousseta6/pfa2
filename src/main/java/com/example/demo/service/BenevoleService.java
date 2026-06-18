package com.example.demo.service;
import com.example.demo.entity.Benevole;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.BenevoleRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.util.List;
 
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BenevoleService {
 
    private final BenevoleRepository benevoleRepository;
    private final PasswordEncoder passwordEncoder;
 
    public List<Benevole> getAll() {
        return benevoleRepository.findAll();
    }
 
    public Benevole getById(Long id) {
        return benevoleRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Bénévole introuvable avec l'id : " + id));
    }
 
    public List<Benevole> getByCompetence(String competence) {
        return benevoleRepository.findByCompetence(competence);
    }
 
    public List<Benevole> getByDisponibilite(String disponibilite) {
        return benevoleRepository.findByDisponibilite(disponibilite);
    }
 
    public List<Benevole> getTopBenevoles() {
        return benevoleRepository.findAllByOrderByNbMissionsEffectueesDesc();
    }
 
    @Transactional
    public Benevole inscrire(Benevole benevole) {
        if (benevole.getMotDePasse() != null) {
            benevole.setMotDePasse(passwordEncoder.encode(benevole.getMotDePasse()));
        }
        benevole.setRole(RoleUtilisateur.BENEVOLE);
        benevole.setEstValide(false);
        benevole.setNbMissionsEffectuees(0);
        return benevoleRepository.save(benevole);
    }
 
    @Transactional
    public Benevole update(Long id, Benevole details) {
        Benevole b = getById(id);
        b.setNom(details.getNom());
        b.setPrenom(details.getPrenom());
        b.setTelephone(details.getTelephone());
        b.setDisponibilite(details.getDisponibilite());
        b.setCompetences(details.getCompetences());
        return benevoleRepository.save(b);
    }
 
    @Transactional
    public Benevole incrementerMissions(Long id) {
        Benevole b = getById(id);
        if (b.getNbMissionsEffectuees() == null) {
            b.setNbMissionsEffectuees(0);
        }
        b.setNbMissionsEffectuees(b.getNbMissionsEffectuees() + 1);
        return benevoleRepository.save(b);
    }
 
    @Transactional
    public void supprimer(Long id) {
        if (!benevoleRepository.existsById(id)) {
            throw new EntityNotFoundException("Bénévole introuvable avec l'id : " + id);
        }
        benevoleRepository.deleteById(id);
    }
}