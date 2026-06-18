package com.example.demo.service;
import com.example.demo.entity.FournisseurStockage;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.FournisseurStockageRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.util.List;
 
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FournisseurStockageService {
 
    private final FournisseurStockageRepository fournisseurRepository;
    private final PasswordEncoder passwordEncoder;
 
    public List<FournisseurStockage> getAll() {
        return fournisseurRepository.findAll();
    }
 
    public FournisseurStockage getById(Long id) {
        return fournisseurRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Fournisseur introuvable avec l'id : " + id));
    }
 
    public List<FournisseurStockage> getAvecCapacite() {
        return fournisseurRepository.findFournisseursAvecCapacite();
    }
 
    @Transactional
    public FournisseurStockage inscrire(FournisseurStockage fournisseur) {
        if (fournisseur.getMotDePasse() != null) {
            fournisseur.setMotDePasse(passwordEncoder.encode(fournisseur.getMotDePasse()));
        }
        fournisseur.setRole(RoleUtilisateur.FOURNISSEUR_STOCKAGE);
        fournisseur.setEstValide(false);
        fournisseur.setCapaciteDisponible(fournisseur.getCapaciteTotale());
        return fournisseurRepository.save(fournisseur);
    }
 
    @Transactional
    public FournisseurStockage update(Long id, FournisseurStockage details) {
        FournisseurStockage f = getById(id);
        f.setNomEntrepot(details.getNomEntrepot());
        f.setCapaciteTotale(details.getCapaciteTotale());
        f.setCapaciteDisponible(details.getCapaciteDisponible());
        f.setAdresseEntrepot(details.getAdresseEntrepot());
        f.setTelephone(details.getTelephone());
        return fournisseurRepository.save(f);
    }
 
    @Transactional
    public FournisseurStockage updateCapacite(Long id, Float capaciteDisponible) {
        FournisseurStockage f = getById(id);
        if (capaciteDisponible < 0 || capaciteDisponible > f.getCapaciteTotale()) {
            throw new IllegalArgumentException("Capacité disponible invalide");
        }
        f.setCapaciteDisponible(capaciteDisponible);
        return fournisseurRepository.save(f);
    }
 
    @Transactional
    public void supprimer(Long id) {
        if (!fournisseurRepository.existsById(id)) {
            throw new EntityNotFoundException("Fournisseur introuvable avec l'id : " + id);
        }
        fournisseurRepository.deleteById(id);
    }
}