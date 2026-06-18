package com.example.demo.controller;
import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Stock;
import com.example.demo.repository.StockRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/stocks")
@RequiredArgsConstructor
public class StockController {

    private final StockRepository stockRepository;

    // GET /api/stocks
    @GetMapping
    public ResponseEntity<ApiResponse<List<Stock>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(stockRepository.findAll()));
    }

    // GET /api/stocks/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Stock>> getById(@PathVariable Long id) {
        return stockRepository.findById(id)
                .map(s -> ResponseEntity.ok(ApiResponse.ok(s)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Stock introuvable avec l'id : " + id)));
    }

    // POST /api/stocks
    @PostMapping
    public ResponseEntity<ApiResponse<Stock>> create(@RequestBody Stock stock) {
        Stock saved = stockRepository.save(stock);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Stock créé", saved));
    }

    // PUT /api/stocks/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Stock>> update(
            @PathVariable Long id, @RequestBody Stock details) {
        return stockRepository.findById(id).map(s -> {
            s.setCategorie(details.getCategorie());
            s.setQuantite(details.getQuantite());
            s.setConditionConservation(details.getConditionConservation());
            s.setTemperatureRequise(details.getTemperatureRequise());
            s.setSeuilMinimum(details.getSeuilMinimum());
            s.setDateExpiration(details.getDateExpiration());
            s.setDateMiseAJour(LocalDateTime.now());
            return ResponseEntity.ok(ApiResponse.ok("Stock mis à jour", stockRepository.save(s)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Stock introuvable avec l'id : " + id)));
    }

    // DELETE /api/stocks/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!stockRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Stock introuvable avec l'id : " + id));
        }
        stockRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Stock supprimé", null));
    }

    // GET /api/stocks/alertes
    @GetMapping("/alertes")
    public ResponseEntity<ApiResponse<List<Stock>>> getStocksEnAlerte() {
        return ResponseEntity.ok(ApiResponse.ok(stockRepository.findStocksEnAlerte()));
    }

    // GET /api/stocks/categorie/{categorie}
    @GetMapping("/categorie/{categorie}")
    public ResponseEntity<ApiResponse<List<Stock>>> getByCategorie(@PathVariable String categorie) {
        return ResponseEntity.ok(ApiResponse.ok(stockRepository.findByCategorie(categorie)));
    }

    // GET /api/stocks/fournisseur/{fournisseurId}
    @GetMapping("/fournisseur/{fournisseurId}")
    public ResponseEntity<ApiResponse<List<Stock>>> getByFournisseur(@PathVariable Long fournisseurId) {
        return ResponseEntity.ok(ApiResponse.ok(stockRepository.findByFournisseurId(fournisseurId)));
    }

    // PATCH /api/stocks/{id}/quantite
    @PatchMapping("/{id}/quantite")
    public ResponseEntity<ApiResponse<Stock>> updateQuantite(
            @PathVariable Long id, @RequestParam Float quantite) {
        return stockRepository.findById(id).map(s -> {
            s.setQuantite(quantite);
            s.setDateMiseAJour(LocalDateTime.now());
            return ResponseEntity.ok(ApiResponse.ok("Quantité mise à jour", stockRepository.save(s)));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Stock introuvable avec l'id : " + id)));
    }
}
