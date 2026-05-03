package com.example.demo.controller;
import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.AffectationMission;
import com.example.demo.enums.StatutAffectation;
import com.example.demo.repository.AffectationMissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/affectations-missions")
@RequiredArgsConstructor
public class AffectationMissionController {

    private final AffectationMissionRepository affectationRepository;

    // GET /api/affectations-missions
    @GetMapping
    public ResponseEntity<ApiResponse<List<AffectationMission>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(affectationRepository.findAll()));
    }

    // GET /api/affectations-missions/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AffectationMission>> getById(@PathVariable Long id) {
        return affectationRepository.findById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Affectation introuvable avec l'id : " + id)));
    }

    // POST /api/affectations-missions  (inscription d'un bénévole à une mission)
    @PostMapping
    public ResponseEntity<ApiResponse<AffectationMission>> create(@RequestBody AffectationMission affectation) {
        Long benevoleId = affectation.getBenevole().getId();
        Long missionId  = affectation.getMission().getId();

        if (affectationRepository.existsByBenevoleIdAndMissionId(benevoleId, missionId)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Ce bénévole est déjà inscrit à cette mission"));
        }
        AffectationMission saved = affectationRepository.save(affectation);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Inscription à la mission enregistrée", saved));
    }

    // DELETE /api/affectations-missions/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!affectationRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Affectation introuvable avec l'id : " + id));
        }
        affectationRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Affectation supprimée", null));
    }

    // GET /api/affectations-missions/benevole/{benevoleId}
    @GetMapping("/benevole/{benevoleId}")
    public ResponseEntity<ApiResponse<List<AffectationMission>>> getByBenevole(@PathVariable Long benevoleId) {
        return ResponseEntity.ok(ApiResponse.ok(affectationRepository.findByBenevoleId(benevoleId)));
    }

    // GET /api/affectations-missions/mission/{missionId}
    @GetMapping("/mission/{missionId}")
    public ResponseEntity<ApiResponse<List<AffectationMission>>> getByMission(@PathVariable Long missionId) {
        return ResponseEntity.ok(ApiResponse.ok(affectationRepository.findByMissionId(missionId)));
    }

    // GET /api/affectations-missions/mission/{missionId}/count
    @GetMapping("/mission/{missionId}/count")
    public ResponseEntity<ApiResponse<Long>> countAcceptees(@PathVariable Long missionId) {
        long count = affectationRepository.countAccepteesByMissionId(missionId);
        return ResponseEntity.ok(ApiResponse.ok(count));
    }

    // GET /api/affectations-missions/benevole/{benevoleId}/actives
    @GetMapping("/benevole/{benevoleId}/actives")
    public ResponseEntity<ApiResponse<List<AffectationMission>>> getActivesParBenevole(@PathVariable Long benevoleId) {
        return ResponseEntity.ok(ApiResponse.ok(
                affectationRepository.findAffectationsActivesParBenevole(benevoleId)));
    }

    // PATCH /api/affectations-missions/{id}/statut
    @PatchMapping("/{id}/statut")
    public ResponseEntity<ApiResponse<AffectationMission>> updateStatut(
            @PathVariable Long id, @RequestParam StatutAffectation statut) {
        return affectationRepository.findById(id).map(a -> {
            a.setStatut(statut.name());
            return ResponseEntity.ok(ApiResponse.ok("Statut mis à jour", affectationRepository.save(a)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Affectation introuvable avec l'id : " + id)));
    }

    // PATCH /api/affectations-missions/{id}/feedback
    @PatchMapping("/{id}/feedback")
    public ResponseEntity<ApiResponse<AffectationMission>> addFeedback(
            @PathVariable Long id, @RequestParam String feedback) {
        return affectationRepository.findById(id).map(a -> {
            a.setFeedback(feedback);
            return ResponseEntity.ok(ApiResponse.ok("Feedback enregistré", affectationRepository.save(a)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Affectation introuvable avec l'id : " + id)));
    }
}
