package com.example.demo.controller;

import com.example.demo.dtos.ApiResponse;
import com.example.demo.entity.Utilisateur;
import com.example.demo.service.GeminiChatService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final GeminiChatService geminiChatService;

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<String>> chat(
            @RequestBody ChatPayload payload,
            @AuthenticationPrincipal Utilisateur user) {
        
        if (user == null) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error("Utilisateur non authentifié."));
        }

        String aiResponse = geminiChatService.chat(
                payload.getMessage(),
                user,
                payload.getHistory(),
                payload.getPage()
        );

        return ResponseEntity.ok(ApiResponse.ok("IA Réponse générée", aiResponse));
    }

    @Data
    public static class ChatPayload {
        private String message;
        private List<Map<String, String>> history;
        private String page;
    }
}
