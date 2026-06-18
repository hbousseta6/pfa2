package com.example.demo.controller;
import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Notification;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;

    // GET /api/notifications
    @GetMapping
    public ResponseEntity<ApiResponse<List<Notification>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(notificationRepository.findAll()));
    }
    // GET /api/notifications/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Notification>> getById(@PathVariable Long id) {
        return notificationRepository.findById(id)
                .map(n -> ResponseEntity.ok(ApiResponse.ok(n)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Notification introuvable avec l'id : " + id)));
    }
    // POST /api/notifications
    @PostMapping
    public ResponseEntity<ApiResponse<Notification>> create(@RequestBody Notification notification) {
        Notification saved = notificationService.createNotification(
                notification.getUtilisateurId(),
                notification.getType(),
                notification.getMessage()
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Notification envoyée", saved));
    }
    // DELETE /api/notifications/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!notificationRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Notification introuvable avec l'id : " + id));
        }
        notificationRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Notification supprimée", null));
    }
    // GET /api/notifications/utilisateur/{userId}
    @GetMapping("/utilisateur/{userId}")
    public ResponseEntity<ApiResponse<List<Notification>>> getByUtilisateur(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(
                notificationRepository.findByUtilisateurIdOrderByDateCreationDesc(userId)));
    }
    // GET /api/notifications/utilisateur/{userId}/non-lues
    @GetMapping("/utilisateur/{userId}/non-lues")
    public ResponseEntity<ApiResponse<List<Notification>>> getNonLues(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(
                notificationRepository.findByUtilisateurIdAndEstLue(userId, false)));
    }
    // GET /api/notifications/utilisateur/{userId}/count-non-lues
    @GetMapping("/utilisateur/{userId}/count-non-lues")
    public ResponseEntity<ApiResponse<Long>> countNonLues(@PathVariable Long userId) {
        long count = notificationRepository.countByUtilisateurIdAndEstLue(userId, false);
        return ResponseEntity.ok(ApiResponse.ok(count));
    }
    // PATCH /api/notifications/{id}/marquer-lue
    @PatchMapping("/{id}/marquer-lue")
    public ResponseEntity<ApiResponse<Notification>> marquerLue(@PathVariable Long id) {
        try {
            Notification n = notificationService.marquerLue(id);
            return ResponseEntity.ok(ApiResponse.ok("Notification marquée comme lue", n));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
    // PATCH /api/notifications/utilisateur/{userId}/marquer-toutes-lues
    @PatchMapping("/utilisateur/{userId}/marquer-toutes-lues")
    public ResponseEntity<ApiResponse<Integer>> marquerToutesLues(@PathVariable Long userId) {
        int updated = notificationService.marquerToutesLues(userId);
        return ResponseEntity.ok(ApiResponse.ok(updated + " notification(s) marquée(s) comme lues", updated));
    }
}

