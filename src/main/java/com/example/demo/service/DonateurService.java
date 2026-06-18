package com.example.demo.service;
import com.example.demo.entity.Donateur;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.DonateurRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.util.List;
 
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DonateurService {
 
    private final DonateurRepository donateurRepository;
    private final PasswordEncoder passwordEncoder;
 
    public List<Donateur> getAll() {
        return donateurRepository.findAll();
    }
 
    public Donateur getById(Long id) {
        return donateurRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Donateur introuvable avec l'id : " + id));
    }
 
    public Donateur getByEmail(String email) {
        return donateurRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("Donateur introuvable avec l'email : " + email));
    }
 
    public List<Donateur> getDonateursActifs() {
        return donateurRepository.findDonateursAvecDonsPublies();
    }
 
    @Transactional
    public Donateur inscrire(Donateur donateur) {
        if (donateurRepository.findByEmail(donateur.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email déjà utilisé : " + donateur.getEmail());
        }
        if (donateur.getMotDePasse() != null) {
            donateur.setMotDePasse(passwordEncoder.encode(donateur.getMotDePasse()));
        }
        donateur.setRole(RoleUtilisateur.DONATEUR);
        donateur.setEstValide(false);
        return donateurRepository.save(donateur);
    }
 
    @Transactional
    public Donateur update(Long id, Donateur details) {
        Donateur donateur = getById(id);
        donateur.setNom(details.getNom());
        donateur.setPrenom(details.getPrenom());
        donateur.setTelephone(details.getTelephone());
        donateur.setAdresse(details.getAdresse());
        donateur.setTypeOrganisation(details.getTypeOrganisation());
        donateur.setSiret(details.getSiret());
        return donateurRepository.save(donateur);
    }
 
    @Transactional
    public void supprimer(Long id) {
        if (!donateurRepository.existsById(id)) {
            throw new EntityNotFoundException("Donateur introuvable avec l'id : " + id);
        }
        donateurRepository.deleteById(id);
    }
}
