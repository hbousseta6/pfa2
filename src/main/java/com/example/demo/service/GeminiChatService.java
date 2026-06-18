package com.example.demo.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiChatService {

    private final McpToolsService mcpToolsService;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.model:gemini-2.5-flash}")
    private String modelName;

    private HttpClient httpClient;
    private boolean isConfigured = false;

    @PostConstruct
    public void init() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        // Fallback to system env vars if properties key is empty
        String activeKey = apiKey;
        if (activeKey == null || activeKey.trim().isEmpty()) {
            activeKey = System.getenv("GEMINI_API_KEY");
        }
        if (activeKey == null || activeKey.trim().isEmpty()) {
            activeKey = System.getenv("GOOGLE_API_KEY");
        }

        if (activeKey != null && !activeKey.trim().isEmpty()) {
            this.apiKey = activeKey;
            this.isConfigured = true;
            log.info("Gemini Chat Service configuré avec succès avec le modèle : {}", modelName);
        } else {
            log.warn("Gemini API Key manquante dans application.properties ou env variables. Le chatbot utilisera des réponses simulées de secours.");
        }
    }

    /**
     * Gère la conversation avec Gemini avec support des Outils MCP.
     */
    public String chat(String message, com.example.demo.entity.Utilisateur user, List<Map<String, String>> history, String page) {
        String userRole = user != null ? user.getRole().name() : "USER";
        if (!isConfigured) {
            return generateSimulatedResponse(message, userRole);
        }

        try {
            // 1. Définir le message système en fonction du rôle, de la page et des infos utilisateur
            String systemInstructions = getSystemInstructions(user, page);
            
            // 2. Construire la liste des messages (Système + Historique + Message Actuel)
            ArrayNode messagesArray = objectMapper.createArrayNode();
            
            // Message Système
            messagesArray.add(objectMapper.createObjectNode()
                    .put("role", "system")
                    .put("content", systemInstructions));

            // Historique
            if (history != null) {
                for (Map<String, String> histMsg : history) {
                    messagesArray.add(objectMapper.createObjectNode()
                            .put("role", histMsg.get("role"))
                            .put("content", histMsg.get("content")));
                }
            }

            // Message utilisateur actuel
            messagesArray.add(objectMapper.createObjectNode()
                    .put("role", "user")
                    .put("content", message));

            // 3. Définir les Outils MCP sous forme de JSON Schema
            ArrayNode toolsArray = getToolsSpecification();

            // 4. Effectuer la première requête à Gemini (via l'endpoint compatible OpenAI)
            String requestPayload = buildRequestPayload(messagesArray, toolsArray);
            String responseBody = sendGeminiRequest(requestPayload);

            JsonNode responseJson = objectMapper.readTree(responseBody);
            JsonNode choiceNode = responseJson.path("choices").path(0);
            JsonNode messageNode = choiceNode.path("message");
            
            // Vérifier s'il y a un appel d'outil
            if (messageNode.has("tool_calls")) {
                ArrayNode toolCalls = (ArrayNode) messageNode.path("tool_calls");
                
                // Ajouter le message d'assistant d'origine contenant l'appel d'outil
                messagesArray.add(messageNode.deepCopy());

                // Traiter chaque appel d'outil
                for (JsonNode toolCall : toolCalls) {
                    String toolId = toolCall.path("id").asText();
                    String functionName = toolCall.path("function").path("name").asText();
                    String argumentsStr = toolCall.path("function").path("arguments").asText();
                    
                    log.info("Gemini appelle l'outil MCP : {} avec args : {}", functionName, argumentsStr);

                    // Vérification de sécurité des rôles avant exécution de l'outil
                    String toolResult;
                    if (!isUserAuthorizedForTool(userRole, functionName)) {
                        toolResult = "{\"error\": \"Non autorisé. Votre rôle '" + userRole + "' ne vous permet pas d'utiliser l'outil '" + functionName + "'.\"}";
                    } else {
                        toolResult = executeTool(functionName, argumentsStr, user);
                    }

                    // Ajouter la réponse de l'outil à la liste des messages
                    ObjectNode toolMessage = objectMapper.createObjectNode();
                    toolMessage.put("role", "tool");
                    toolMessage.put("tool_call_id", toolId);
                    toolMessage.put("name", functionName);
                    toolMessage.put("content", toolResult);
                    messagesArray.add(toolMessage);
                }

                // Faire le second appel d'intégration des résultats d'outils
                String finalPayload = buildRequestPayload(messagesArray, null);
                String finalResponseBody = sendGeminiRequest(finalPayload);
                
                JsonNode finalResponseJson = objectMapper.readTree(finalResponseBody);
                return finalResponseJson.path("choices").path(0).path("message").path("content").asText();
            } else {
                // Pas d'outil appelé, retourner le texte brut
                return messageNode.path("content").asText();
            }

        } catch (Exception e) {
            log.error("Erreur lors de la communication avec Gemini Chat : {}", e.getMessage(), e);
            return "Désolé, une erreur s'est produite lors de la communication avec l'assistant Gemini : " + e.getMessage();
        }
    }

    private String buildRequestPayload(ArrayNode messages, ArrayNode tools) {
        ObjectNode requestBody = objectMapper.createObjectNode();
        requestBody.put("model", modelName);
        requestBody.set("messages", messages);
        if (tools != null && !tools.isEmpty()) {
            requestBody.set("tools", tools);
            requestBody.put("tool_choice", "auto");
        }
        return requestBody.toString();
    }

    private String sendGeminiRequest(String payload) throws Exception {
        int maxRetries = 3;
        int delayMs = 1500;
        HttpResponse<String> response = null;

        for (int i = 0; i < maxRetries; i++) {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + apiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();

            response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            
            if (response.statusCode() == 200) {
                return response.body();
            }

            // Retry on temporary 503 (Service Unavailable / Spikes in demand) or 429 (Rate Limit)
            if (response.statusCode() == 503 || response.statusCode() == 429) {
                log.warn("Gemini API a retourné le statut {}. Nouvelle tentative dans {} ms (tentative {} de {})...", 
                         response.statusCode(), delayMs, i + 1, maxRetries);
                Thread.sleep(delayMs);
                delayMs *= 2; // Backoff exponentiel
            } else {
                break;
            }
        }

        throw new RuntimeException("Erreur API Gemini (Status " + (response != null ? response.statusCode() : "unknown") + ") : " + (response != null ? response.body() : "Aucune réponse"));
    }

    /**
     * Exécute la logique de l'outil sélectionné avec le contexte utilisateur.
     */
    private String executeTool(String name, String argumentsJson, com.example.demo.entity.Utilisateur user) {
        try {
            Map<String, Object> args = objectMapper.readValue(argumentsJson, new TypeReference<Map<String, Object>>() {});
            String role = user.getRole().name();
            Long currentUserId = user.getId();

            switch (name) {
                case "analyzeDonation": {
                    Long donId = parseLong(args.get("donId"), null);
                    if (donId == null) return "{\"error\": \"donId manquant ou invalide.\"}";
                    return objectMapper.writeValueAsString(mcpToolsService.analyzeDonation(donId));
                }
                    
                case "validateDonation": {
                    Long valId = parseLong(args.get("donId"), null);
                    if (valId == null) return "{\"error\": \"donId manquant ou invalide.\"}";
                    Boolean accept = parseBoolean(args.get("accepter"), null);
                    if (accept == null) return "{\"error\": \"accepter manquant ou invalide.\"}";
                    String comment = (String) args.getOrDefault("raison", "Traité par l'IA");
                    return objectMapper.writeValueAsString(mcpToolsService.validateDonation(valId, accept, comment));
                }
                    
                case "getExpiringProducts": {
                    Integer days = parseInteger(args.get("daysLimit"), 3);
                    return objectMapper.writeValueAsString(mcpToolsService.getExpiringProducts(days));
                }
                    
                case "getLowStockProducts":
                    return objectMapper.writeValueAsString(mcpToolsService.getLowStockProducts());
                    
                case "assignNearestDriver": {
                    Long assId = parseLong(args.get("donId"), null);
                    if (assId == null) return "{\"error\": \"donId manquant ou invalide.\"}";
                    return objectMapper.writeValueAsString(mcpToolsService.assignNearestDriver(assId));
                }
                    
                case "optimizeRoute": {
                    Long driverId = "LIVREUR".equals(role) ? currentUserId : parseLong(args.get("driverId"), null);
                    if (driverId == null) return "{\"error\": \"driverId manquant ou invalide.\"}";
                    return objectMapper.writeValueAsString(mcpToolsService.optimizeRoute(driverId));
                }
                    
                case "calculateDistance": {
                    String o = (String) args.get("origin");
                    String d = (String) args.get("destination");
                    return objectMapper.writeValueAsString(mcpToolsService.calculateDistance(o, d));
                }
                    
                case "generateStockReport":
                    return objectMapper.writeValueAsString(mcpToolsService.generateStockReport());
                    
                case "generateLogisticsReport":
                    return objectMapper.writeValueAsString(mcpToolsService.generateLogisticsReport());
                    
                case "getDashboardStatistics":
                    return objectMapper.writeValueAsString(mcpToolsService.getDashboardStatistics());

                case "getDonations": {
                    Long donateurFilterId = "DONATEUR".equals(role) ? currentUserId : parseLong(args.get("donateurId"), null);
                    String stat = (String) args.get("statut");
                    return objectMapper.writeValueAsString(mcpToolsService.getDonations(donateurFilterId, stat));
                }

                case "createDonation": {
                    String titre = (String) args.get("titre");
                    String categorie = (String) args.get("categorie");
                    Float quantite = parseFloat(args.get("quantite"), null);
                    String unite = (String) args.get("unite");
                    String adresseCollecte = (String) args.get("adresseCollecte");
                    String ville = (String) args.get("ville");
                    String desc = (String) args.get("description");
                    Long donateurId = "DONATEUR".equals(role) ? currentUserId : parseLong(args.get("donateurId"), null);
                    return objectMapper.writeValueAsString(mcpToolsService.createDonation(titre, categorie, quantite, unite, adresseCollecte, ville, desc, donateurId));
                }

                case "updateDonation": {
                    Long id = parseLong(args.get("id"), null);
                    if (id == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    String titre = (String) args.get("titre");
                    String statD = (String) args.get("statut");
                    Float qty = parseFloat(args.get("quantite"), null);
                    return objectMapper.writeValueAsString(mcpToolsService.updateDonation(id, statD, titre, qty));
                }

                case "deleteDonation": {
                    Long delId = parseLong(args.get("id"), null);
                    if (delId == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    return objectMapper.writeValueAsString(mcpToolsService.deleteDonation(delId));
                }

                case "getStocks": {
                    String cat = (String) args.get("categorie");
                    Long fournisseurId = "FOURNISSEUR_STOCKAGE".equals(role) ? currentUserId : parseLong(args.get("fournisseurId"), null);
                    return objectMapper.writeValueAsString(mcpToolsService.getStocks(cat, fournisseurId));
                }

                case "updateStock": {
                    Long id = parseLong(args.get("id"), null);
                    if (id == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    Float quantite = parseFloat(args.get("quantite"), null);
                    Integer seuilMinimum = parseInteger(args.get("seuilMinimum"), null);
                    String dateExpiration = (String) args.get("dateExpiration");
                    return objectMapper.writeValueAsString(mcpToolsService.updateStock(id, quantite, seuilMinimum, dateExpiration));
                }

                case "getMissions": {
                    Long misLivreurId = null;
                    Long misBenevoleId = null;
                    if ("LIVREUR".equals(role)) {
                        misLivreurId = currentUserId;
                    } else if ("BENEVOLE".equals(role)) {
                        misBenevoleId = currentUserId;
                    } else if ("ADMINISTRATEUR".equals(role)) {
                        misLivreurId = parseLong(args.get("livreurId"), null);
                        misBenevoleId = parseLong(args.get("benevoleId"), null);
                    }
                    Long misAssocId = parseLong(args.get("associationId"), null);
                    String misStatut = (String) args.get("statut");
                    return objectMapper.writeValueAsString(mcpToolsService.getMissions(misLivreurId, misBenevoleId, misAssocId, misStatut));
                }

                case "acceptMission": {
                    Long misId = parseLong(args.get("id"), null);
                    if (misId == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    Long accLivreurId = "LIVREUR".equals(role) ? currentUserId : parseLong(args.get("livreurId"), null);
                    return objectMapper.writeValueAsString(mcpToolsService.acceptMission(misId, accLivreurId));
                }

                case "updateMissionStatus": {
                    Long statusMisId = parseLong(args.get("id"), null);
                    if (statusMisId == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    String statusVal = (String) args.get("statut");
                    return objectMapper.writeValueAsString(mcpToolsService.updateMissionStatus(statusMisId, statusVal));
                }

                case "refuseMission": {
                    Long refMisId = parseLong(args.get("id"), null);
                    if (refMisId == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    return objectMapper.writeValueAsString(mcpToolsService.refuseMission(refMisId));
                }

                case "reportMissionIncident": {
                    Long incMisId = parseLong(args.get("id"), null);
                    if (incMisId == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    String notes = (String) args.get("notes");
                    return objectMapper.writeValueAsString(mcpToolsService.reportMissionIncident(incMisId, notes));
                }

                case "getDemandes": {
                    Long demBenefId = "BENEFICIAIRE".equals(role) ? currentUserId : parseLong(args.get("beneficiaireId"), null);
                    String demStatut = (String) args.get("statut");
                    return objectMapper.writeValueAsString(mcpToolsService.getDemandes(demBenefId, demStatut));
                }

                case "createDemande": {
                    String titre = (String) args.get("titre");
                    String description = (String) args.get("description");
                    String categorie = (String) args.get("categorie");
                    Float quantite = parseFloat(args.get("quantite"), null);
                    String unite = (String) args.get("unite");
                    String adresseLivraison = (String) args.get("adresseLivraison");
                    Long beneficiaireId = "BENEFICIAIRE".equals(role) ? currentUserId : parseLong(args.get("beneficiaireId"), null);
                    return objectMapper.writeValueAsString(mcpToolsService.createDemande(titre, description, categorie, quantite, unite, adresseLivraison, beneficiaireId));
                }

                case "updateDemandeStatus": {
                    Long statusDemId = parseLong(args.get("id"), null);
                    if (statusDemId == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    String statusDemVal = (String) args.get("statut");
                    return objectMapper.writeValueAsString(mcpToolsService.updateDemandeStatus(statusDemId, statusDemVal));
                }

                case "deleteDemande": {
                    Long delId = parseLong(args.get("id"), null);
                    if (delId == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    return objectMapper.writeValueAsString(mcpToolsService.deleteDemande(delId));
                }

                case "getUsers": {
                    String userRoleFilter = (String) args.get("role");
                    return objectMapper.writeValueAsString(mcpToolsService.getUsers(userRoleFilter));
                }

                case "updateUserStatus": {
                    Long targetUserId = parseLong(args.get("id"), null);
                    if (targetUserId == null) return "{\"error\": \"id manquant ou invalide.\"}";
                    Boolean estValide = parseBoolean(args.get("estValide"), null);
                    if (estValide == null) return "{\"error\": \"estValide manquant ou invalide.\"}";
                    return objectMapper.writeValueAsString(mcpToolsService.updateUserStatus(targetUserId, estValide));
                }

                case "updateStorageCapacity": {
                    Long fsId = "FOURNISSEUR_STOCKAGE".equals(role) ? currentUserId : parseLong(args.get("fournisseurId"), null);
                    Float capTotale = parseFloat(args.get("capaciteTotale"), null);
                    Float capDispo = parseFloat(args.get("capaciteDisponible"), null);
                    return objectMapper.writeValueAsString(mcpToolsService.updateStorageCapacity(fsId, capTotale, capDispo));
                }
                    
                default:
                    return "{\"error\": \"Outil inconnu : " + name + "\"}";
            }
        } catch (Exception e) {
            return "{\"error\": \"Échec d'exécution de l'outil : " + e.getMessage() + "\"}";
        }
    }

    private Integer parseInteger(Object obj, Integer defaultValue) {
        if (obj == null) return defaultValue;
        if (obj instanceof Number) {
            return ((Number) obj).intValue();
        }
        try {
            return Integer.parseInt(obj.toString());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    private Long parseLong(Object obj, Long defaultValue) {
        if (obj == null) return defaultValue;
        if (obj instanceof Number) {
            return ((Number) obj).longValue();
        }
        try {
            return Long.parseLong(obj.toString());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    private Float parseFloat(Object obj, Float defaultValue) {
        if (obj == null) return defaultValue;
        if (obj instanceof Number) {
            return ((Number) obj).floatValue();
        }
        try {
            return Float.parseFloat(obj.toString());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    private Boolean parseBoolean(Object obj, Boolean defaultValue) {
        if (obj == null) return defaultValue;
        if (obj instanceof Boolean) {
            return (Boolean) obj;
        }
        String str = obj.toString().trim().toLowerCase();
        if ("true".equals(str) || "1".equals(str)) return true;
        if ("false".equals(str) || "0".equals(str)) return false;
        return defaultValue;
    }

    /**
     * Détermine les permissions de sécurité d'exécution des outils selon le rôle.
     */
    private boolean isUserAuthorizedForTool(String role, String toolName) {
        if ("ADMINISTRATEUR".equals(role)) {
            return true;
        }

        switch (toolName) {
            case "calculateDistance":
                return true;

            case "analyzeDonation":
                return Arrays.asList("DONATEUR", "LIVREUR", "BENEVOLE", "BENEFICIAIRE").contains(role);

            case "getDonations":
                return Arrays.asList("DONATEUR", "FOURNISSEUR_STOCKAGE").contains(role);
            case "createDonation":
            case "updateDonation":
                return "DONATEUR".equals(role);
            case "deleteDonation":
                return Arrays.asList("DONATEUR", "FOURNISSEUR_STOCKAGE").contains(role);

            case "getStocks":
            case "updateStock":
            case "getExpiringProducts":
            case "getLowStockProducts":
            case "generateStockReport":
            case "updateStorageCapacity":
                return "FOURNISSEUR_STOCKAGE".equals(role);

            case "getMissions":
            case "acceptMission":
            case "refuseMission":
            case "reportMissionIncident":
            case "updateMissionStatus":
            case "optimizeRoute":
                return Arrays.asList("LIVREUR", "BENEVOLE").contains(role);

            case "getDemandes":
                return Arrays.asList("BENEFICIAIRE", "BENEVOLE").contains(role);
            case "createDemande":
            case "deleteDemande":
                return "BENEFICIAIRE".equals(role);

            default:
                return false;
        }
    }

    private String getSystemInstructions(com.example.demo.entity.Utilisateur user, String page) {
        String role = user != null ? user.getRole().name() : "USER";
        String base = "Tu es l'assistant IA officiel intelligent de la plateforme de gestion des dons alimentaires GestionDons. " +
                "Tu aides les utilisateurs à accomplir leurs tâches quotidiennes et à exécuter des actions réelles de façon sécurisée et structurée. " +
                "Tu as accès à des outils connectés en temps réel avec la base de données. " +
                "Ne mentionne JAMAIS de requêtes SQL directement. " +
                "Explique clairement tes réponses à l'utilisateur. Ton rôle actuel est : " + role + ". ";

        if (user != null) {
            base += "Les informations de l'utilisateur connecté actuel sont : " +
                    "ID = " + user.getId() + ", " +
                    "Email = " + user.getEmail() + ", " +
                    "Nom = " + user.getNom() + " " + user.getPrenom() + ", " +
                    "Ville d'activité = " + user.getVille() + ". " +
                    "Tu dois obligatoirement utiliser ces informations de session pour exécuter les outils MCP correspondants (par exemple pour optimiser la tournée de ce livreur avec son ID ou analyser ses dons) sans JAMAIS lui demander son ID de livreur ou de donateur dans le chat. ";
        }

        String pageFriendly = "Inconnue";
        if (page != null) {
            if (page.equals("/")) pageFriendly = "Tableau de bord (Accueil)";
            else if (page.equals("/dons")) pageFriendly = "Gestion des dons";
            else if (page.equals("/beneficiaires")) pageFriendly = "Liste des bénéficiaires";
            else if (page.equals("/livreurs")) pageFriendly = "Liste des livreurs";
            else if (page.equals("/stocks")) pageFriendly = "Inventaire et stocks";
            else if (page.equals("/utilisateurs")) pageFriendly = "Gestion des utilisateurs (Admin)";
            else if (page.equals("/demandes-admin")) pageFriendly = "Toutes les demandes de dons (Admin)";
            else if (page.equals("/demandes-dons")) pageFriendly = "Mes demandes de dons";
            else if (page.equals("/benevoles")) pageFriendly = "Liste des bénévoles";
            else if (page.equals("/donateurs")) pageFriendly = "Liste des donateurs";
            else if (page.equals("/fournisseurs-stockage")) pageFriendly = "Fournisseurs de stockage";
            else if (page.equals("/collectes") || page.equals("/missions")) pageFriendly = "Missions et collectes logistiques";
            else pageFriendly = page;
        }

        base += "La page actuellement ouverte par l'utilisateur dans l'interface est : \"" + pageFriendly + "\" (route : " + (page != null ? page : "/") + "). " +
                "Tu dois obligatoirement prendre en compte ce contexte de page. Si l'utilisateur demande d'effectuer une action ou pose une question relative à cette page, " +
                "priorise et propose en premier lieu des actions ou informations en rapport avec cette page. " +
                "Tu es capable de remplacer la navigation manuelle en effectuant directement les actions via les outils. ";

        base += "\n\n=== RÈGLES DE LA PLATEFORME (PROMPT SYSTÈME) ===\n" +
                "1. CHAQUE UTILISATEUR POSSÈDE UN PROFIL AVEC UNE SECTION NOTIFICATIONS.\n" +
                "Chaque utilisateur doit recevoir une notification lorsqu'un changement est effectué sur les éléments liés à son compte ou à son activité. " +
                "Les notifications doivent apparaître dans la section \"Notifications\" du profil utilisateur.\n" +
                "Types de changements à notifier :\n" +
                "- Mise à jour d'un don\n" +
                "- Suppression d'un don\n" +
                "- Modification du stock alimentaire\n" +
                "- Validation ou refus d'un don\n" +
                "- Attribution d'un don à un bénéficiaire ou livreur\n" +
                "\n" +
                "2. FOURNISSEUR DE STOCK :\n" +
                "Le fournisseur de stock (FOURNISSEUR_STOCKAGE) a le droit de :\n" +
                "- Ajouter un stock (ajouterStock / createStock)\n" +
                "- Modifier un stock (updateStock / updateQuantite)\n" +
                "- Supprimer un stock (deleteStock)\n" +
                "- Supprimer un don associé à son stock (deleteDonation)\n" +
                "Toute suppression ou modification effectuée par le fournisseur doit générer une notification pour les utilisateurs concernés.\n" +
                "\n" +
                "3. RÈGLES ADMIN (CATÉGORIE : NOURRITURE) :\n" +
                "L'administrateur (ADMINISTRATEUR) peut gérer les dons dans la catégorie \"nourriture\".\n" +
                "Les types de nourriture à inclure et catégoriser dans la plateforme sont :\n" +
                "- Produits de base : riz, pâtes, semoule, farine\n" +
                "- Conserves : thon, sardines, légumes en conserve, haricots\n" +
                "- Produits laitiers : lait, yaourt, fromage\n" +
                "- Protéines : viande, poulet, œufs, poisson\n" +
                "- Produits frais : fruits, légumes, salade\n" +
                "- Boulangerie : pain, biscuits, viennoiseries\n" +
                "- Produits divers : huile, sucre, sel, épices\n" +
                "- Produits spécifiques : nourriture bébé, produits diététiques\n" +
                "Lorsque tu catégorises ou gères des aliments, utilise strictement cette taxonomie de nourriture.\n\n";

        switch (role) {
            case "ADMINISTRATEUR":
                return base + "En tant qu'administrateur, tu as une gestion complète de la plateforme (utilisateurs en attente, dons, stocks, missions, livraisons, statistiques). Tu es autorisé à exécuter TOUTES les actions et à appeler tous les rapports statistiques.";
            case "DONATEUR":
                return base + "En tant que donateur, tu as accès à tes dons personnels. Tu peux les lister avec 'getDonations', voir leur historique et statut, et en soumettre de nouveaux avec 'createDonation'. Tu n'as pas accès aux stocks, aux missions logistiques ou aux demandes d'autres utilisateurs.";
            case "LIVREUR":
                return base + "En tant que livreur, tu as accès à tes missions de livraison assignées via 'getMissions' (où le livreurId est le tien). Tu peux accepter une mission, consulter et optimiser tes itinéraires de livraison avec 'optimizeRoute', et mettre à jour l'état des livraisons.";
            case "BENEFICIAIRE":
                return base + "En tant que bénéficiaire, tu as uniquement accès à tes propres demandes d'aide alimentaire. Tu peux les lister avec 'getDemandes' (où le beneficiaireId est le tien) ou en créer avec 'createDemande'.";
            case "BENEVOLE":
                return base + "En tant que bénévole, tu peux lister les demandes d'aide alimentaire globales avec 'getDemandes' pour savoir où aider, voir tes participations de bénévolat actives avec 'getMissions' (où le benevoleId est le tien), et t'inscrire à de nouvelles missions.";
            case "FOURNISSEUR_STOCKAGE":
                return base + "En tant que fournisseur de stockage, tu gères le stock de l'entrepôt. Tu peux lister tes stocks avec 'getStocks' (fournisseurId est le tien), voir les réceptions à venir en consultant les dons avec 'getDonations' (dons au statut VALIDE ou COLLECTE), suivre les expirations et mettre à jour ta capacité de stockage.";
            default:
                return base + "Tu as des droits limités. Réponds avec courtoisie en guidant l'utilisateur.";
        }
    }

    /**
     * Spécification de tous les outils MCP (JSON Schema) disponibles pour l'IA.
     */
    private ArrayNode getToolsSpecification() {
        ArrayNode tools = objectMapper.createArrayNode();

        // 1. analyzeDonation
        tools.add(createToolNode("analyzeDonation", "Analyze a specific donation to check expiration risk, quantity anomalies, and estimate geocoding coordinates.",
                createSingleParam("donId", "integer", "The ID of the donation to analyze.")));

        // 2. validateDonation
        ObjectNode valProps = objectMapper.createObjectNode();
        valProps.set("donId", objectMapper.createObjectNode().put("type", "integer").put("description", "The ID of the donation."));
        valProps.set("accepter", objectMapper.createObjectNode().put("type", "boolean").put("description", "True to validate/accept, False to refuse."));
        valProps.set("raison", objectMapper.createObjectNode().put("type", "string").put("description", "The explanation/reason for validation."));
        tools.add(createToolNode("validateDonation", "Validate (accept or refuse) a donation. Updates the donation status and logs the decision.", valProps, Arrays.asList("donId", "accepter")));

        // 3. getExpiringProducts
        tools.add(createToolNode("getExpiringProducts", "List all stock items or active donations expiring within a given limit of days.",
                createSingleParam("daysLimit", "integer", "Number of days limit (default is 3 days)")));

        // 4. getLowStockProducts
        tools.add(createToolNode("getLowStockProducts", "List products that are in low stock (quantity is below or equal to their minimum threshold).", null));

        // 5. assignNearestDriver
        tools.add(createToolNode("assignNearestDriver", "Automatically geocode a donation location, find available drivers, calculate driving distance, and assign the nearest driver by scheduling a collection.",
                createSingleParam("donId", "integer", "The ID of the donation to assign a driver to.")));

        // 6. optimizeRoute
        tools.add(createToolNode("optimizeRoute", "Optimize the sequence of collection points (waypoints) for a specific driver using routing distances.",
                createSingleParam("driverId", "integer", "The ID of the driver whose route to optimize. (Optional for drivers themselves)")));

        // 7. calculateDistance
        ObjectNode distProps = objectMapper.createObjectNode();
        distProps.set("origin", objectMapper.createObjectNode().put("type", "string").put("description", "Start address or coordinate (lat,lng)."));
        distProps.set("destination", objectMapper.createObjectNode().put("type", "string").put("description", "Destination address or coordinate (lat,lng)."));
        tools.add(createToolNode("calculateDistance", "Calculate the driving distance and estimated time between two addresses.", distProps, Arrays.asList("origin", "destination")));

        // 8. generateStockReport
        tools.add(createToolNode("generateStockReport", "Generate a global stock health status report including rotation, low stocks, and FIFO priority recommendations.", null));

        // 9. generateLogisticsReport
        tools.add(createToolNode("generateLogisticsReport", "Generate a logistics report including delivery success rates, total distances driven, and top performing drivers.", null));

        // 10. getDashboardStatistics
        tools.add(createToolNode("getDashboardStatistics", "Get overall real-time KPI statistics for the manager's dashboard.", null));

        // 11. getDonations
        ObjectNode donProps = objectMapper.createObjectNode();
        donProps.set("donateurId", objectMapper.createObjectNode().put("type", "integer").put("description", "The ID of the donateur to filter donations."));
        donProps.set("statut", objectMapper.createObjectNode().put("type", "string").put("description", "Filter by status: PUBLIE, VALIDE, EN_STOCK, etc."));
        tools.add(createToolNode("getDonations", "Retrieve a list of donations, optionally filtered by donateur or status.", donProps, null));

        // 12. createDonation
        ObjectNode createDonProps = objectMapper.createObjectNode();
        createDonProps.set("titre", objectMapper.createObjectNode().put("type", "string").put("description", "Title of the donation."));
        createDonProps.set("categorie", objectMapper.createObjectNode().put("type", "string").put("description", "Category: Produits de base, Conserves, Produits laitiers, Protéines, Produits frais, Boulangerie, Produits divers, Produits spécifiques"));
        createDonProps.set("quantite", objectMapper.createObjectNode().put("type", "number").put("description", "Quantity of the donation."));
        createDonProps.set("unite", objectMapper.createObjectNode().put("type", "string").put("description", "Unit of measurement: KG, L, Unités, etc."));
        createDonProps.set("adresseCollecte", objectMapper.createObjectNode().put("type", "string").put("description", "Address where the donation is collected."));
        createDonProps.set("ville", objectMapper.createObjectNode().put("type", "string").put("description", "City of collection."));
        createDonProps.set("description", objectMapper.createObjectNode().put("type", "string").put("description", "Optional description."));
        createDonProps.set("donateurId", objectMapper.createObjectNode().put("type", "integer").put("description", "The ID of the donateur (Optional for donateurs)."));
        tools.add(createToolNode("createDonation", "Create a new donation in the platform.", createDonProps, Arrays.asList("titre", "categorie", "quantite", "unite", "adresseCollecte", "ville")));

        // 13. updateDonation
        ObjectNode updateDonProps = objectMapper.createObjectNode();
        updateDonProps.set("id", objectMapper.createObjectNode().put("type", "integer").put("description", "The ID of the donation to update."));
        updateDonProps.set("statut", objectMapper.createObjectNode().put("type", "string").put("description", "New status to apply."));
        updateDonProps.set("titre", objectMapper.createObjectNode().put("type", "string").put("description", "New title to set."));
        updateDonProps.set("quantite", objectMapper.createObjectNode().put("type", "number").put("description", "New quantity to set."));
        tools.add(createToolNode("updateDonation", "Update an existing donation's details or status.", updateDonProps, Arrays.asList("id")));

        // 14. deleteDonation
        tools.add(createToolNode("deleteDonation", "Delete a donation by ID.",
                createSingleParam("id", "integer", "The ID of the donation to delete.")));

        // 15. getStocks
        ObjectNode stocksProps = objectMapper.createObjectNode();
        stocksProps.set("categorie", objectMapper.createObjectNode().put("type", "string").put("description", "Filter by category."));
        stocksProps.set("fournisseurId", objectMapper.createObjectNode().put("type", "integer").put("description", "Filter by storage provider ID."));
        tools.add(createToolNode("getStocks", "Retrieve active stocks in warehouses, optionally filtered by category or provider.", stocksProps, null));

        // 16. updateStock
        ObjectNode updateStockProps = objectMapper.createObjectNode();
        updateStockProps.set("id", objectMapper.createObjectNode().put("type", "integer").put("description", "ID of the stock entry."));
        updateStockProps.set("quantite", objectMapper.createObjectNode().put("type", "number").put("description", "New quantity."));
        updateStockProps.set("seuilMinimum", objectMapper.createObjectNode().put("type", "integer").put("description", "New minimum safety threshold."));
        updateStockProps.set("dateExpiration", objectMapper.createObjectNode().put("type", "string").put("description", "New expiration date (YYYY-MM-DD)."));
        tools.add(createToolNode("updateStock", "Update stock quantity, threshold, or expiration details.", updateStockProps, Arrays.asList("id")));

        // 17. getMissions
        ObjectNode misProps = objectMapper.createObjectNode();
        misProps.set("livreurId", objectMapper.createObjectNode().put("type", "integer").put("description", "Filter by driver ID."));
        misProps.set("benevoleId", objectMapper.createObjectNode().put("type", "integer").put("description", "Filter by volunteer ID."));
        misProps.set("associationId", objectMapper.createObjectNode().put("type", "integer").put("description", "Filter by association."));
        misProps.set("statut", objectMapper.createObjectNode().put("type", "string").put("description", "Filter by status: DISPONIBLE, ASSIGNEE, TERMINEE, etc."));
        tools.add(createToolNode("getMissions", "Retrieve logistics/volunteering missions, optionally filtered.", misProps, null));

        // 18. acceptMission
        ObjectNode accProps = objectMapper.createObjectNode();
        accProps.set("id", objectMapper.createObjectNode().put("type", "integer").put("description", "ID of the mission to accept."));
        accProps.set("livreurId", objectMapper.createObjectNode().put("type", "integer").put("description", "ID of the driver/volunteer accepting."));
        tools.add(createToolNode("acceptMission", "Accept a logistics or volunteering mission.", accProps, Arrays.asList("id", "livreurId")));

        // 19. updateMissionStatus
        ObjectNode updateMisProps = objectMapper.createObjectNode();
        updateMisProps.set("id", objectMapper.createObjectNode().put("type", "integer").put("description", "ID of the mission."));
        updateMisProps.set("statut", objectMapper.createObjectNode().put("type", "string").put("description", "New status (TERMINEE, ASSIGNEE, EN_COURS, etc.)."));
        tools.add(createToolNode("updateMissionStatus", "Update the status of a logistics or volunteering mission. Finishing it completes stock transactions.", updateMisProps, Arrays.asList("id", "statut")));

        // 20. getDemandes
        ObjectNode demProps = objectMapper.createObjectNode();
        demProps.set("beneficiaireId", objectMapper.createObjectNode().put("type", "integer").put("description", "Filter by beneficiary user ID."));
        demProps.set("statut", objectMapper.createObjectNode().put("type", "string").put("description", "Filter by status: EN_ATTENTE, ACCEPTEE, REFUSEE, LIVREE, etc."));
        tools.add(createToolNode("getDemandes", "Retrieve donation/help requests, optionally filtered.", demProps, null));

        // 21. createDemande
        ObjectNode createDemProps = objectMapper.createObjectNode();
        createDemProps.set("titre", objectMapper.createObjectNode().put("type", "string").put("description", "Title of the request."));
        createDemProps.set("description", objectMapper.createObjectNode().put("type", "string").put("description", "Details about the need."));
        createDemProps.set("categorie", objectMapper.createObjectNode().put("type", "string").put("description", "Product category."));
        createDemProps.set("quantite", objectMapper.createObjectNode().put("type", "number").put("description", "Required quantity."));
        createDemProps.set("unite", objectMapper.createObjectNode().put("type", "string").put("description", "Unit of measurement."));
        createDemProps.set("adresseLivraison", objectMapper.createObjectNode().put("type", "string").put("description", "Destination delivery address."));
        tools.add(createToolNode("createDemande", "Submit a new help request to the platform.", createDemProps, Arrays.asList("titre", "description", "categorie", "quantite", "unite", "adresseLivraison")));

        // 22. updateDemandeStatus
        ObjectNode updateDemStatusProps = objectMapper.createObjectNode();
        updateDemStatusProps.set("id", objectMapper.createObjectNode().put("type", "integer").put("description", "ID of the request."));
        updateDemStatusProps.set("statut", objectMapper.createObjectNode().put("type", "string").put("description", "New status (ACCEPTEE, REFUSEE, etc.)."));
        tools.add(createToolNode("updateDemandeStatus", "Change status of a request. Accepting creates a shipping mission; Refusing releases stock.", updateDemStatusProps, Arrays.asList("id", "statut")));

        // 23. getUsers
        tools.add(createToolNode("getUsers", "Get all registered users or filter by role.",
                createSingleParam("role", "string", "Filter by role: ADMINISTRATEUR, DONATEUR, LIVREUR, etc.")));

        // 24. updateUserStatus
        ObjectNode userStatusProps = objectMapper.createObjectNode();
        userStatusProps.set("id", objectMapper.createObjectNode().put("type", "integer").put("description", "ID of the user."));
        userStatusProps.set("estValide", objectMapper.createObjectNode().put("type", "boolean").put("description", "True to validate, False to suspend/block."));
        tools.add(createToolNode("updateUserStatus", "Validate or suspend/block a user account.", userStatusProps, Arrays.asList("id", "estValide")));

        // 25. updateStorageCapacity
        ObjectNode fsProps = objectMapper.createObjectNode();
        fsProps.set("fournisseurId", objectMapper.createObjectNode().put("type", "integer").put("description", "ID of the storage provider."));
        fsProps.set("capaciteTotale", objectMapper.createObjectNode().put("type", "number").put("description", "New total capacity."));
        fsProps.set("capaciteDisponible", objectMapper.createObjectNode().put("type", "number").put("description", "New available capacity."));
        tools.add(createToolNode("updateStorageCapacity", "Update warehouse capacity details.", fsProps, Arrays.asList("fournisseurId")));

        // 26. refuseMission
        tools.add(createToolNode("refuseMission", "Decline or refuse an assigned mission, releasing it back to available driver pool.",
                createSingleParam("id", "integer", "The ID of the mission to decline/refuse.")));

        // 27. reportMissionIncident
        ObjectNode incProps = objectMapper.createObjectNode();
        incProps.set("id", objectMapper.createObjectNode().put("type", "integer").put("description", "The ID of the mission where incident occurred."));
        incProps.set("notes", objectMapper.createObjectNode().put("type", "string").put("description", "Explanation of the delay, problem or incident."));
        tools.add(createToolNode("reportMissionIncident", "Report a delay, incident, or problem for an active mission.", incProps, Arrays.asList("id", "notes")));

        // 28. deleteDemande
        tools.add(createToolNode("deleteDemande", "Delete a help request (demande de don) by ID.",
                createSingleParam("id", "integer", "The ID of the request to delete.")));

        return tools;
    }

    private ObjectNode createToolNode(String name, String description, ObjectNode properties, List<String> required) {
        ObjectNode tool = objectMapper.createObjectNode();
        tool.put("type", "function");
        ObjectNode function = objectMapper.createObjectNode();
        function.put("name", name);
        function.put("description", description);
        if (properties != null) {
            ObjectNode parameters = objectMapper.createObjectNode();
            parameters.put("type", "object");
            parameters.set("properties", properties);
            if (required != null) {
                ArrayNode reqArr = objectMapper.createArrayNode();
                required.forEach(reqArr::add);
                parameters.set("required", reqArr);
            }
            function.set("parameters", parameters);
        }
        tool.set("function", function);
        return tool;
    }

    private ObjectNode createToolNode(String name, String description, ObjectNode properties) {
        List<String> required = null;
        if (properties != null) {
            required = new ArrayList<>();
            properties.fieldNames().forEachRemaining(required::add);
        }
        return createToolNode(name, description, properties, required);
    }

    private ObjectNode createSingleParam(String paramName, String type, String description) {
        ObjectNode props = objectMapper.createObjectNode();
        props.set(paramName, objectMapper.createObjectNode().put("type", type).put("description", description));
        return props;
    }

    /**
     * Réponse simulée de secours si la clé d'API Gemini n'est pas configurée.
     */
    private String generateSimulatedResponse(String message, String role) {
        String msg = message.toLowerCase();
        if (msg.contains("expire") || msg.contains("expiration")) {
            return "[Mode Démo Gemini - Réponse simulée]\n\n" +
                    "Voici l'état des expirations imminentes dans les 3 prochains jours :\n" +
                    "- **Don #1 (Lait demi-écrémé, 200L)** : Expire demain. Suggéré de distribuer d'urgence (Priorité FIFO 1).\n" +
                    "- **Don #3 (Tomates fraîches, 50kg)** : Expire dans 2 jours.\n\n" +
                    "Vous pouvez lancer la validation rapide ou assigner un livreur d'urgence.";
        }
        if (msg.contains("faible") || msg.contains("stock")) {
            return "[Mode Démo Gemini - Réponse simulée]\n\n" +
                    "Les produits suivants sont actuellement sous leur seuil minimum :\n" +
                    "- **Catégorie Féculents** : Quantité restante : 12 kg (Seuil min : 50 kg).\n" +
                    "- **Catégorie Produits laitiers** : Quantité restante : 5 kg (Seuil min : 20 kg).\n\n" +
                    "Il est recommandé de contacter des donateurs pour renflouer ces catégories.";
        }
        if (msg.contains("livreur") || msg.contains("itinéraire") || msg.contains("tournée")) {
            return "[Mode Démo Gemini - Réponse simulée]\n\n" +
                    "Optimisation de la tournée simulée :\n" +
                    "Le livreur le plus proche identifié est **Jean Dupont**. Sa distance estimée par rapport au don alimentaire est de **3.2 km** (durée de trajet estimée : **8 minutes**).\n" +
                    "Itinéraire optimisé proposé pour regrouper 2 collectes :\n" +
                    "1. Départ : Position actuelle de Jean\n" +
                    "2. Étape 1 : Collecte Don #5 (Boulangerie Centrale, Paris)\n" +
                    "3. Étape 2 : Collecte Don #8 (Supermarché Bio, Paris)\n" +
                    "4. Arrivée : Entrepôt Central.\n" +
                    "Gain estimé : **4.5 km économisés (soit -15 min de temps de conduite)**.";
        }
        return "[Mode Démo Gemini - Assistant IA]\n\n" +
                "Bonjour ! Je suis connecté aux données de la plateforme (Rôle : " + role + ").\n" +
                "La clé d'API Google Gemini n'est pas encore saisie dans vos fichiers de configuration, je fonctionne donc en mode simulation.\n\n" +
                "N'hésitez pas à me demander des rapports de stock, des analyses de dons, ou d'optimiser les trajets des livreurs !";
    }
}
