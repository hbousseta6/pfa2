package com.example.demo.service;
import com.example.demo.entity.Association1;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.AssociationRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.util.List;
 
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AssociationService {
 
    private final AssociationRepository associationRepository;
    private final PasswordEncoder passwordEncoder;
 
    public List<Association1> getAll() {
        return associationRepository.findAll();
    }
 
    public Association1 getById(Long id) {
        return associationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Association introuvable avec l'id : " + id));
    }
 
    public List<Association1> getByZone(String zone) {
        return associationRepository.findByZoneGeographiqueContainingIgnoreCase(zone);
    }
 
    @Transactional
    public Association1 inscrire(Association1 association) {
        if (association.getNumeroAgrement() != null &&
                associationRepository.existsByNumeroAgrement(association.getNumeroAgrement())) {
            throw new IllegalArgumentException("Numéro d'agrément déjà enregistré");
        }
        if (association.getMotDePasse() != null) {
            association.setMotDePasse(passwordEncoder.encode(association.getMotDePasse()));
        }
        association.setRole(RoleUtilisateur.ASSOCIATION);
        association.setEstValide(false);
        return associationRepository.save(association);
    }
 
    @Transactional
    public Association1 update(Long id, Association1 details) {
        Association1 a = getById(id);
        a.setNom(details.getNom());
        a.setPrenom(details.getPrenom());
        a.setTelephone(details.getTelephone());
        a.setAdresse(details.getAdresse());
        a.setNomAssociation(details.getNomAssociation());
        a.setZoneGeographique(details.getZoneGeographique());
        return associationRepository.save(a);
    }
 
    @Transactional
    public void supprimer(Long id) {
        if (!associationRepository.existsById(id)) {
            throw new EntityNotFoundException("Association introuvable avec l'id : " + id);
        }
        associationRepository.deleteById(id);
    }
}
