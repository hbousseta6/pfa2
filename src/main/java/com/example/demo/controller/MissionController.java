package com.example.demo.controller;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Mission;
import com.example.demo.enums.StatutMission;
import com.example.demo.repository.MissionRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/missions")
@RequiredArgsConstructor
public class MissionController {

    private final MissionRepository missionRepository;
    private final com.example.demo.service.MissionService missionService;

    // GET /api/missions
    @GetMapping
    public ResponseEntity<ApiResponse<List<Mission>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(missionService.getAll()));
    }

    // GET /api/missions/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Mission>> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(missionService.getById(id)));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // GET /api/missions/disponibles
    @GetMapping("/disponibles")
    public ResponseEntity<ApiResponse<List<Mission>>> getDisponibles() {
        return ResponseEntity.ok(ApiResponse.ok(missionService.getMissionsDisponibles()));
    }

    // POST /api/missions/{id}/accepter
    @PostMapping("/{id}/accepter")
    public ResponseEntity<ApiResponse<Mission>> accepter(@PathVariable Long id, @RequestParam Long livreurId) {
        try {
            Mission accepted = missionService.accepterMission(id, livreurId);
            return ResponseEntity.ok(ApiResponse.ok("Mission acceptée avec succès", accepted));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/missions/{id}/terminer
    @PostMapping("/{id}/terminer")
    public ResponseEntity<ApiResponse<Mission>> terminer(@PathVariable Long id) {
        try {
            Mission finished = missionService.terminerMission(id);
            return ResponseEntity.ok(ApiResponse.ok("Mission terminée avec succès", finished));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/missions
    @PostMapping
    public ResponseEntity<ApiResponse<Mission>> create(@RequestBody Mission mission) {
        Mission saved = missionService.create(mission);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Mission créée", saved));
    }

    // PUT /api/missions/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Mission>> update(
            @PathVariable Long id,
            @RequestBody Mission details
    ) {
        return missionRepository.findById(id).map(m -> {

            m.setType(details.getType());
            m.setDescription(details.getDescription());
            m.setDateDebut(details.getDateDebut());
            m.setDateFin(details.getDateFin());
            m.setStatut(details.getStatut());
            m.setLieu(details.getLieu());
            m.setNbBenevoles(details.getNbBenevoles());

            m.setDon(details.getDon());
            m.setLivreur(details.getLivreur());
            m.setAssociation(details.getAssociation());

            m.setDatePlanification(details.getDatePlanification());
            m.setDateCollecte(details.getDateCollecte());
            m.setDateLivraison(details.getDateLivraison());

            Mission updated = missionRepository.save(m);

            return ResponseEntity.ok(ApiResponse.ok("Mission mise à jour", updated));

        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Mission introuvable avec l'id : " + id)));
    }

    // DELETE /api/missions/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!missionRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Mission introuvable avec l'id : " + id));
        }

        missionRepository.deleteById(id);

        return ResponseEntity.ok(ApiResponse.ok("Mission supprimée", null));
    }

    // GET /api/missions/association/{associationId}
    @GetMapping("/association/{associationId}")
    public ResponseEntity<ApiResponse<List<Mission>>> getByAssociation(@PathVariable Long associationId) {
        return ResponseEntity.ok(ApiResponse.ok(missionRepository.findByAssociationId(associationId)));
    }

    // GET /api/missions/livreur/{livreurId}
    @GetMapping("/livreur/{livreurId}")
    public ResponseEntity<ApiResponse<List<Mission>>> getByLivreur(@PathVariable Long livreurId) {
        return ResponseEntity.ok(ApiResponse.ok(missionRepository.findByLivreurId(livreurId)));
    }

    // GET /api/missions/don/{donId}
    @GetMapping("/don/{donId}")
    public ResponseEntity<ApiResponse<List<Mission>>> getByDon(@PathVariable Long donId) {
        return ResponseEntity.ok(ApiResponse.ok(missionRepository.findByDonId(donId)));
    }

    // GET /api/missions/statut/{statut}
    @GetMapping("/statut/{statut}")
    public ResponseEntity<ApiResponse<List<Mission>>> getByStatut(@PathVariable StatutMission statut) {
        return ResponseEntity.ok(ApiResponse.ok(missionRepository.findByStatut(statut)));
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<ApiResponse<Mission>> updateStatut(
            @PathVariable Long id,
            @RequestParam StatutMission statut
    ) {
        try {
            Mission updated = missionService.changerStatut(id, statut);
            return ResponseEntity.ok(ApiResponse.ok("Statut mis à jour", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/missions/{id}/refuser
    @PostMapping("/{id}/refuser")
    public ResponseEntity<ApiResponse<Mission>> refuser(@PathVariable Long id) {
        try {
            Mission refused = missionService.refuserMission(id);
            return ResponseEntity.ok(ApiResponse.ok("Mission refusée/libérée avec succès", refused));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // POST /api/missions/{id}/signaler-probleme?notes=Retard
    @PostMapping("/{id}/signaler-probleme")
    public ResponseEntity<ApiResponse<Mission>> signalerProbleme(
            @PathVariable Long id,
            @RequestParam String notes
    ) {
        try {
            Mission updated = missionService.signalerIncident(id, notes);
            return ResponseEntity.ok(ApiResponse.ok("Problème signalé avec succès", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}