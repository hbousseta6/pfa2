package com.example.demo.service;
import com.example.demo.entity.Beneficiaire;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.BeneficiaireRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
//import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.util.List;
 
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BeneficiaireService {
 
    private final BeneficiaireRepository beneficiaireRepository;
    //private final PasswordEncoder passwordEncoder;
 
    public List<Beneficiaire> getAll() {
        return beneficiaireRepository.findAll();
    }
 
    public Beneficiaire getById(Long id) {
        return beneficiaireRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Bénéficiaire introuvable avec l'id : " + id));
    }
 
    public List<Beneficiaire> getPrioritaires() {
        return beneficiaireRepository.findAllByOrderByScorePrioriteDesc();
    }
 
    public List<Beneficiaire> getBySituation(String situation) {
        return beneficiaireRepository.findBySituationSociale(situation);
    }
 
    public List<Beneficiaire> getByStatut(String statut) {
        return beneficiaireRepository.findByStatut(statut);
    }
 
    @Transactional
    public Beneficiaire inscrire(Beneficiaire beneficiaire) {
        // beneficiaire.setMotDePasse(passwordEncoder.encode(beneficiaire.getMotDePasse()));
        beneficiaire.setRole(RoleUtilisateur.BENEFICIAIRE);
        beneficiaire.setEstValide(false);
        return beneficiaireRepository.save(beneficiaire);
    }
 
    @Transactional
    public Beneficiaire update(Long id, Beneficiaire details) {
        Beneficiaire b = getById(id);
        b.setNom(details.getNom());
        b.setPrenom(details.getPrenom());
        b.setTelephone(details.getTelephone());
        b.setAdresse(details.getAdresse());
        b.setSituationSociale(details.getSituationSociale());
        b.setTailleFamille(details.getTailleFamille());
        b.setScorePriorite(details.getScorePriorite());
        return beneficiaireRepository.save(b);
    }
 
    @Transactional
    public Beneficiaire updateStatut(Long id, String statut) {
        Beneficiaire b = getById(id);
        b.setStatut(statut);
        return beneficiaireRepository.save(b);
    }
 
    @Transactional
    public void supprimer(Long id) {
        if (!beneficiaireRepository.existsById(id)) {
            throw new EntityNotFoundException("Bénéficiaire introuvable avec l'id : " + id);
        }
        beneficiaireRepository.deleteById(id);
    }
}
