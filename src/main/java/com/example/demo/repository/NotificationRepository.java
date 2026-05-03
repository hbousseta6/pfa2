package com.example.demo.repository;
import com.example.demo.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByDestinataireId(Long utilisateurId);

    List<Notification> findByDestinataireIdAndEstLue(Long utilisateurId, Boolean estLue);

    List<Notification> findByDestinataireIdOrderByDateEnvoiDesc(Long utilisateurId);

    long countByDestinataireIdAndEstLue(Long utilisateurId, Boolean estLue);

    // Marquer toutes les notifications d'un utilisateur comme lues
    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.estLue = true WHERE n.destinataire.id = :userId")
    int marquerToutesLues(@Param("userId") Long utilisateurId);
}
