package com.example.demo.controller;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.service.GeminiService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/gemini")
@RequiredArgsConstructor
public class GeminiController {

    private final GeminiService geminiService;

    /**
     * Endpoint to chat with Google Gemini.
     * Accepts a JSON body with a "prompt" property.
     *
     * @param payload The request body containing the prompt.
     * @return Response entity wrapping the Gemini text response.
     */
    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<String>> chat(@RequestBody ChatPayload payload) {
        if (payload == null || payload.getPrompt() == null || payload.getPrompt().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Le prompt ne peut pas être vide."));
        }

        try {
            String geminiResponse = geminiService.generateContent(payload.getPrompt());
            return ResponseEntity.ok(ApiResponse.ok("Réponse Gemini générée avec succès.", geminiResponse));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("Erreur de configuration : " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("Erreur lors de la génération du contenu : " + e.getMessage()));
        }
    }

    @Data
    public static class ChatPayload {
        private String prompt;
    }
}
