package com.example.demo.service;

import com.example.demo.entity.Notification;
import com.example.demo.repository.NotificationRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public Notification createNotification(Long utilisateurId, String type, String message) {
        Notification notification = new Notification();
        notification.setUtilisateurId(utilisateurId);
        notification.setType(type);
        notification.setMessage(message);
        notification.setEstLue(false);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void notifierChangementStatut(Long userId, String entite, String ancienStatut, String nouveauStatut) {
        String msg = String.format("Le statut de votre %s a changé de %s à %s.", entite, ancienStatut, nouveauStatut);
        createNotification(userId, "STATUT_CHANGE", msg);
    }

    @Transactional
    public Notification marquerLue(Long notifId) {
        Notification notification = notificationRepository.findById(notifId)
                .orElseThrow(() -> new EntityNotFoundException("Notification introuvable avec l'id : " + notifId));
        notification.setEstLue(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public int marquerToutesLues(Long userId) {
        return notificationRepository.marquerToutesLues(userId);
    }
}
