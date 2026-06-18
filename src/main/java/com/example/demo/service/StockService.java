package com.example.demo.service;

import com.example.demo.entity.FournisseurStockage;
import com.example.demo.entity.Stock;
import com.example.demo.enums.StatutStock;
import com.example.demo.repository.StockRepository;
import com.example.demo.repository.FournisseurStockageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StockService {

    private final StockRepository stockRepository;
    private final FournisseurStockageRepository fournisseurRepository;
    private final WebSocketService webSocketService;
    private final NotificationService notificationService;

    @Transactional
    public void reserverStock(String categorie, Float quantite) {
        List<Stock> stocks = stockRepository.findByCategorie(categorie);
        float totalDisponible = (float) stocks.stream().mapToDouble(Stock::getQuantiteDisponible).sum();
        if (totalDisponible < quantite) {
            throw new IllegalArgumentException("Stock insuffisant pour la catégorie " + categorie + " (demandé: " + quantite + ", disponible: " + totalDisponible + ")");
        }
        float resteAReserver = quantite;
        for (Stock s : stocks) {
            if (resteAReserver <= 0) break;
            float dispo = s.getQuantiteDisponible();
            if (dispo > 0) {
                float aReserver = Math.min(dispo, resteAReserver);
                s.setQuantiteReservee(s.getQuantiteReservee() + aReserver);
                if (s.getQuantiteDisponible() <= 0) {
                    s.setStatut(StatutStock.RESERVE);
                }
                stockRepository.save(s);
                resteAReserver -= aReserver;
            }
        }
        webSocketService.sendUpdate("STOCK_UPDATE", null);
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void livrerStock(String categorie, Float quantite) {
        List<Stock> stocks = stockRepository.findByCategorie(categorie);
        float totalReserve = (float) stocks.stream().mapToDouble(Stock::getQuantiteReservee).sum();
        if (totalReserve < quantite) {
            throw new IllegalArgumentException("Quantité réservée insuffisante pour livrer");
        }

        float resteALivrer = quantite;
        for (Stock s : stocks) {
            if (resteALivrer <= 0) break;
            float reserved = s.getQuantiteReservee();
            if (reserved > 0) {
                float aLivrer = Math.min(reserved, resteALivrer);
                s.setQuantiteReservee(Math.max(0.0f, s.getQuantiteReservee() - aLivrer));
                s.setQuantite(Math.max(0.0f, s.getQuantite() - aLivrer));
                if (s.getQuantite() <= 0) {
                    s.setStatut(StatutStock.LIVRE);
                } else if (s.getQuantiteDisponible() > 0) {
                    s.setStatut(StatutStock.DISPONIBLE);
                }
                Stock saved = stockRepository.save(s);

                // Recalculer capacité fournisseur
                if (saved.getFournisseur() != null) {
                    FournisseurStockage fs = saved.getFournisseur();
                    List<Stock> stocksFournisseur = stockRepository.findByFournisseurId(fs.getId());
                    double totalQuantite = stocksFournisseur.stream().mapToDouble(Stock::getQuantite).sum();
                    float dispo = (fs.getCapaciteTotale() != null ? fs.getCapaciteTotale() : 0.0f) - (float) totalQuantite;
                    fs.setCapaciteDisponible(Math.max(0.0f, dispo));
                    fournisseurRepository.save(fs);
                }

                resteALivrer -= aLivrer;
            }
        }
        webSocketService.sendUpdate("STOCK_UPDATE", null);
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public Stock ajouterStock(String categorie, Float quantite, FournisseurStockage fournisseur) {
        List<Stock> stocks = stockRepository.findByCategorie(categorie);
        Stock target = null;
        if (fournisseur != null) {
            for (Stock s : stocks) {
                if (s.getFournisseur() != null && s.getFournisseur().getId().equals(fournisseur.getId())) {
                    target = s;
                    break;
                }
            }
        } else if (!stocks.isEmpty()) {
            target = stocks.get(0);
        }

        Stock saved;
        if (target != null) {
            target.setQuantite(target.getQuantite() + quantite);
            target.setStatut(StatutStock.DISPONIBLE);
            target.setDateMiseAJour(LocalDateTime.now());
            saved = stockRepository.save(target);
        } else {
            Stock newStock = new Stock(categorie, quantite, "Standard", 20.0f, 10, fournisseur);
            newStock.setStatut(StatutStock.DISPONIBLE);
            saved = stockRepository.save(newStock);
        }

        // Recalculer capacité fournisseur
        if (saved.getFournisseur() != null) {
            FournisseurStockage fs = saved.getFournisseur();
            List<Stock> stocksFournisseur = stockRepository.findByFournisseurId(fs.getId());
            double totalQuantite = stocksFournisseur.stream().mapToDouble(Stock::getQuantite).sum();
            float dispo = (fs.getCapaciteTotale() != null ? fs.getCapaciteTotale() : 0.0f) - (float) totalQuantite;
            fs.setCapaciteDisponible(Math.max(0.0f, dispo));
            fournisseurRepository.save(fs);
        }

        webSocketService.sendUpdate("STOCK_UPDATE", null);
        return saved;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void libererStock(String categorie, Float quantite) {
        List<Stock> stocks = stockRepository.findByCategorie(categorie);
        float resteALiberer = quantite;
        for (Stock s : stocks) {
            if (resteALiberer <= 0) break;
            float reserved = s.getQuantiteReservee();
            if (reserved > 0) {
                float aLiberer = Math.min(reserved, resteALiberer);
                s.setQuantiteReservee(Math.max(0.0f, s.getQuantiteReservee() - aLiberer));
                if (s.getQuantite() > 0 && s.getQuantiteDisponible() > 0) {
                    s.setStatut(StatutStock.DISPONIBLE);
                }
                stockRepository.save(s);
                resteALiberer -= aLiberer;
            }
        }
        webSocketService.sendUpdate("STOCK_UPDATE", null);
    }

    @Transactional
    public Stock saveStock(Stock stock) {
        Stock saved = stockRepository.save(stock);

        // Recalculer capacité fournisseur
        if (saved.getFournisseur() != null) {
            FournisseurStockage fs = saved.getFournisseur();
            recalculerCapacite(fs);
            
            // Notifier le fournisseur
            notificationService.createNotification(
                fs.getId(),
                "STOCK_CREE",
                "Un nouveau stock de '" + saved.getCategorie() + "' (" + saved.getQuantite() + ") a été ajouté à votre entrepôt."
            );
        }

        webSocketService.sendUpdate("STOCK_UPDATE", null);
        return saved;
    }

    @Transactional
    public Stock updateStock(Long id, Stock details) {
        Stock s = stockRepository.findById(id)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Stock introuvable avec l'id : " + id));

        s.setCategorie(details.getCategorie());
        s.setQuantite(details.getQuantite());
        s.setConditionConservation(details.getConditionConservation());
        s.setTemperatureRequise(details.getTemperatureRequise());
        s.setSeuilMinimum(details.getSeuilMinimum());
        s.setDateExpiration(details.getDateExpiration());
        s.setDateMiseAJour(LocalDateTime.now());

        Stock saved = stockRepository.save(s);

        // Recalculer capacité fournisseur
        if (saved.getFournisseur() != null) {
            FournisseurStockage fs = saved.getFournisseur();
            recalculerCapacite(fs);

            // Notifier le fournisseur
            notificationService.createNotification(
                fs.getId(),
                "STOCK_MODIFIE",
                "Le stock de '" + saved.getCategorie() + "' a été modifié (nouvelle quantité : " + saved.getQuantite() + ")."
            );
        }

        // Notifier les donateurs concernés (si dons associés)
        if (saved.getDons() != null) {
            for (com.example.demo.entity.Don don : saved.getDons()) {
                if (don.getDonateur() != null) {
                    notificationService.createNotification(
                        don.getDonateur().getId(),
                        "STOCK_MODIFIE",
                        "Le stock associé à votre don '" + don.getTitre() + "' a été modifié."
                    );
                }
            }
        }

        webSocketService.sendUpdate("STOCK_UPDATE", null);
        return saved;
    }

    @Transactional
    public void deleteStock(Long id) {
        Stock s = stockRepository.findById(id)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Stock introuvable avec l'id : " + id));

        FournisseurStockage fs = s.getFournisseur();

        // Notifier le fournisseur
        if (fs != null) {
            notificationService.createNotification(
                fs.getId(),
                "STOCK_SUPPRIME",
                "Le stock de '" + s.getCategorie() + "' a été supprimé de votre entrepôt."
            );
        }

        // Notifier les donateurs concernés (si dons associés)
        if (s.getDons() != null) {
            for (com.example.demo.entity.Don don : s.getDons()) {
                if (don.getDonateur() != null) {
                    notificationService.createNotification(
                        don.getDonateur().getId(),
                        "STOCK_SUPPRIME",
                        "Le stock associé à votre don '" + don.getTitre() + "' a été supprimé."
                    );
                }
            }
        }

        stockRepository.deleteById(id);

        if (fs != null) {
            recalculerCapacite(fs);
        }

        webSocketService.sendUpdate("STOCK_UPDATE", null);
    }

    @Transactional
    public Stock updateQuantiteStock(Long id, Float quantite) {
        Stock s = stockRepository.findById(id)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Stock introuvable avec l'id : " + id));

        s.setQuantite(quantite);
        s.setDateMiseAJour(LocalDateTime.now());
        Stock saved = stockRepository.save(s);

        if (saved.getFournisseur() != null) {
            FournisseurStockage fs = saved.getFournisseur();
            recalculerCapacite(fs);

            // Notifier le fournisseur
            notificationService.createNotification(
                fs.getId(),
                "STOCK_QUANTITE_MODIFIEE",
                "La quantité du stock de '" + saved.getCategorie() + "' a été mise à jour à " + saved.getQuantite() + "."
            );
        }

        // Notifier les donateurs concernés (si dons associés)
        if (saved.getDons() != null) {
            for (com.example.demo.entity.Don don : saved.getDons()) {
                if (don.getDonateur() != null) {
                    notificationService.createNotification(
                        don.getDonateur().getId(),
                        "STOCK_MODIFIE",
                        "Le stock associé à votre don '" + don.getTitre() + "' a été modifié."
                    );
                }
            }
        }

        webSocketService.sendUpdate("STOCK_UPDATE", null);
        return saved;
    }

    private void recalculerCapacite(FournisseurStockage fs) {
        List<Stock> stocksFournisseur = stockRepository.findByFournisseurId(fs.getId());
        double totalQuantite = stocksFournisseur.stream().mapToDouble(Stock::getQuantite).sum();
        float dispo = (fs.getCapaciteTotale() != null ? fs.getCapaciteTotale() : 0.0f) - (float) totalQuantite;
        fs.setCapaciteDisponible(Math.max(0.0f, dispo));
        fournisseurRepository.save(fs);
    }
}
