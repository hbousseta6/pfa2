package com.example.demo.service;

import com.google.genai.Client;
import com.google.genai.types.GenerateContentResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiService {

    private final Client geminiClient;

    @Value("${gemini.api.model:gemini-2.5-flash}")
    private String modelName;

    @Value("${gemini.api.key:}")
    private String apiKey;

    /**
     * Sends a prompt to the Google Gemini API and returns the generated content.
     *
     * @param prompt The input text prompt.
     * @return The response text from Gemini.
     */
    public String generateContent(String prompt) {
        if (prompt == null || prompt.trim().isEmpty()) {
            throw new IllegalArgumentException("Prompt cannot be null or empty");
        }

        log.info("Sending prompt to Gemini API using model: {}", modelName);

        // Validation of API Key configuration (both properties and env vars)
        String activeKey = apiKey;
        if (activeKey == null || activeKey.trim().isEmpty()) {
            activeKey = System.getenv("GEMINI_API_KEY");
        }
        if (activeKey == null || activeKey.trim().isEmpty()) {
            activeKey = System.getenv("GOOGLE_API_KEY");
        }

        if (activeKey == null || activeKey.trim().isEmpty()) {
            log.error("Gemini API key is not configured. Please set gemini.api.key in application.properties or set the GEMINI_API_KEY environment variable.");
            throw new IllegalStateException("Gemini API key is not configured.");
        }

        try {
            // Call the client models.generateContent API
            GenerateContentResponse response = geminiClient.models.generateContent(modelName, prompt, null);
            
            if (response == null || response.text() == null) {
                log.warn("Gemini returned an empty response.");
                return "";
            }

            log.info("Gemini response generated successfully.");
            return response.text();
        } catch (Exception e) {
            log.error("Error occurred while calling Gemini API: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate content from Gemini API: " + e.getMessage(), e);
        }
    }
}
