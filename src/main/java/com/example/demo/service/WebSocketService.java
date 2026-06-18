package com.example.demo.service;

import com.example.demo.config.WebSocketConfig;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class WebSocketService {

    private final ObjectMapper objectMapper;

    public void sendUpdate(String event, Object data) {
        try {
            Map<String, Object> payload = Map.of("event", event, "data", data != null ? data : Map.of());
            WebSocketConfig.broadcast(objectMapper.writeValueAsString(payload));
        } catch (Exception e) {
            System.err.println("Erreur lors de l'envoi de la notification WebSocket : " + e.getMessage());
        }
    }
}
