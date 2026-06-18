package com.example.demo.service;

import com.google.maps.DirectionsApi;
import com.google.maps.DistanceMatrixApi;
import com.google.maps.GeoApiContext;
import com.google.maps.GeocodingApi;
import com.google.maps.model.*;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class GoogleMapsService {

    private static final Logger log = LoggerFactory.getLogger(GoogleMapsService.class);

    @Value("${google.maps.api.key:demo-key-placeholder}")
    private String apiKey;

    private GeoApiContext context;
    private boolean isConfigured = false;

    @PostConstruct
    public void init() {
        if (apiKey != null && !apiKey.isEmpty() && !apiKey.equals("demo-key-placeholder")) {
            this.context = new GeoApiContext.Builder()
                    .apiKey(apiKey)
                    .build();
            this.isConfigured = true;
            log.info("Google Maps Service configuré avec succès.");
        } else {
            log.warn("Google Maps API Key manquante ou par défaut. Utilisation des fallbacks simulés.");
        }
    }

    /**
     * Géocode une adresse en coordonnées [lat, lng].
     */
    public double[] geocodeAddress(String address) {
        if (isConfigured && address != null && !address.trim().isEmpty()) {
            try {
                GeocodingResult[] results = GeocodingApi.geocode(context, address).await();
                if (results != null && results.length > 0) {
                    LatLng location = results[0].geometry.location;
                    return new double[]{location.lat, location.lng};
                }
            } catch (Exception e) {
                log.warn("Erreur de géocodage Google Maps : {}", e.getMessage(), e);
            }
        }
        // Fallback simulé basé sur l'adresse (déterministe pour démo)
        double baseLat = 48.8566; // Paris
        double baseLng = 2.3522;
        if (address != null) {
            int hash = address.hashCode();
            baseLat += (hash % 100) / 1000.0;
            baseLng += ((hash / 100) % 100) / 1000.0;
        }
        return new double[]{baseLat, baseLng};
    }

    /**
     * Calcule la distance de conduite (en km) et le temps (en minutes) entre deux points.
     */
    public double[] calculateDistance(double latO, double lngO, double latD, double lngD) {
        if (isConfigured) {
            try {
                String origin = latO + "," + lngO;
                String destination = latD + "," + lngD;
                DistanceMatrix matrix = DistanceMatrixApi.getDistanceMatrix(context, new String[]{origin}, new String[]{destination})
                        .mode(TravelMode.DRIVING)
                        .await();
                if (matrix.rows != null && matrix.rows.length > 0 && matrix.rows[0].elements != null && matrix.rows[0].elements.length > 0) {
                    DistanceMatrixElement element = matrix.rows[0].elements[0];
                    if (element.status == DistanceMatrixElementStatus.OK) {
                        double distanceKm = element.distance.inMeters / 1000.0;
                        double durationMin = element.duration.inSeconds / 60.0;
                        return new double[]{distanceKm, durationMin};
                    }
                }
            } catch (Exception e) {
                log.warn("Erreur calcul distance Google Maps : {}", e.getMessage(), e);
            }
        }
        // Fallback: calcul Haversine (distance orthodromique) + estimation de vitesse à 50 km/h
        double R = 6371; // Rayon de la Terre en km
        double dLat = Math.toRadians(latD - latO);
        double dLng = Math.toRadians(lngD - lngO);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(latO)) * Math.cos(Math.toRadians(latD)) *
                   Math.sin(dLng / 2) * Math.sin(dLng / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double distanceKm = R * c;
        // Ajouter un facteur de détour de 30% pour simuler la conduite réelle
        distanceKm = Math.round(distanceKm * 1.3 * 100.0) / 100.0;
        double durationMin = Math.round((distanceKm / 50.0) * 60.0 * 10.0) / 10.0;
        return new double[]{distanceKm, durationMin};
    }

    /**
     * Optimise l'ordre de passage pour une liste d'adresses (waypoints) à partir d'une origine.
     * Retourne l'ordre des index optimisés.
     */
    public List<Integer> optimizeWaypoints(double latOrigine, double lngOrigine, List<double[]> waypoints) {
        List<Integer> order = new ArrayList<>();
        if (waypoints == null || waypoints.isEmpty()) {
            return order;
        }

        if (isConfigured && waypoints.size() <= 25) {
            try {
                String origin = latOrigine + "," + lngOrigine;
                String[] points = new String[waypoints.size()];
                for (int i = 0; i < waypoints.size(); i++) {
                    points[i] = waypoints.get(i)[0] + "," + waypoints.get(i)[1];
                }

                DirectionsResult result = DirectionsApi.newRequest(context)
                        .origin(origin)
                        .destination(origin) // Retour à la base par défaut
                        .waypoints(points)
                        .optimizeWaypoints(true)
                        .await();

                if (result.routes != null && result.routes.length > 0) {
                    int[] optimizedOrder = result.routes[0].waypointOrder;
                    for (int idx : optimizedOrder) {
                        order.add(idx);
                    }
                    return order;
                }
            } catch (Exception e) {
                log.warn("Erreur optimisation itinéraire Google Maps : {}", e.getMessage(), e);
            }
        }

        // Fallback: Glouton (plus proche voisin)
        boolean[] visited = new boolean[waypoints.size()];
        double currentLat = latOrigine;
        double currentLng = lngOrigine;

        for (int step = 0; step < waypoints.size(); step++) {
            int bestIdx = -1;
            double minDist = Double.MAX_VALUE;
            for (int i = 0; i < waypoints.size(); i++) {
                if (!visited[i]) {
                    double[] wp = waypoints.get(i);
                    double dist = Math.pow(wp[0] - currentLat, 2) + Math.pow(wp[1] - currentLng, 2);
                    if (dist < minDist) {
                        minDist = dist;
                        bestIdx = i;
                    }
                }
            }
            if (bestIdx != -1) {
                visited[bestIdx] = true;
                order.add(bestIdx);
                currentLat = waypoints.get(bestIdx)[0];
                currentLng = waypoints.get(bestIdx)[1];
            }
        }
        return order;
    }
}
