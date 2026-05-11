package com.example.demo.service;

import com.example.demo.entity.Don;
import com.example.demo.entity.Donateur;
import com.example.demo.enums.StatutDon;
import com.example.demo.repository.DonRepository;
import com.example.demo.repository.DonateurRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DonService {

    private final DonRepository donRepository;
    private final DonateurRepository donateurRepository;

    public List<Don> getAll() {
        return donRepository.findAll();
    }

    public Don getById(Long id) {
        return donRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Don introuvable avec l'id : " + id));
    }

    public List<Don> getByStatut(StatutDon statut) {
        return donRepository.findByStatutOrderByDateCreationDesc(statut);
    }

    public List<Don> getByDonateur(Long donateurId) {
        return donRepository.findByDonateurId(donateurId);
    }

    public List<Don> getByCategorie(String categorie) {
        return donRepository.findByCategorie(categorie);
    }

    public List<Don> getDonsDisponibles() {
        return donRepository.findDonsPubliesNonCollectes();
    }

    public List<Don> getDonsProches(Double lat, Double lng, Double rayon) {
        return donRepository.findDonsProches(lat, lng, rayon);
    }

    public List<Don> getDonsExpirantAvant(LocalDate date) {
        return donRepository.findByDateExpirationBeforeAndStatutNot(date, StatutDon.DISTRIBUE);
    }

    @Transactional
    public Don publier(Don don, Long donateurId) {
        Donateur donateur = donateurRepository.findById(donateurId)
                .orElseThrow(() -> new EntityNotFoundException("Donateur introuvable avec l'id : " + donateurId));

        don.setDonateur(donateur);
        don.setStatut(StatutDon.PUBLIE);

        return donRepository.save(don);
    }

    @Transactional
    public Don update(Long id, Don details) {
        Don don = getById(id);

        don.setCategorie(details.getCategorie());
        don.setQuantite(details.getQuantite());
        don.setUnite(details.getUnite());
        don.setDescription(details.getDescription());
        don.setLocalisation(details.getLocalisation());
        don.setLatitude(details.getLatitude());
        don.setLongitude(details.getLongitude());
        don.setDateExpiration(details.getDateExpiration());
        don.setPhotos(details.getPhotos());

        return donRepository.save(don);
    }

    @Transactional
    public Don changerStatut(Long id, StatutDon statut) {
        Don don = getById(id);
        don.setStatut(statut);

        return donRepository.save(don);
    }

    @Transactional
    public void supprimer(Long id) {
        Don don = getById(id);

        if (don.getStatut() == StatutDon.COLLECTE || don.getStatut() == StatutDon.DISTRIBUE) {
            throw new IllegalStateException("Impossible de supprimer un don déjà collecté ou distribué");
        }

        donRepository.deleteById(id);
    }
}