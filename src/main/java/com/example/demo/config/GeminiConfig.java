package com.example.demo.config;

import com.google.genai.Client;
import com.google.genai.types.HttpOptions;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Slf4j
@Configuration
public class GeminiConfig {

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.timeout-ms:30000}")
    private int timeoutMs;

    @Bean
    public Client geminiClient() {
        log.info("Initializing Google Gemini API Client...");

        // Resolve API key: check application.properties first, then environment variables
        String activeKey = apiKey;
        if (activeKey == null || activeKey.trim().isEmpty()) {
            activeKey = System.getenv("GEMINI_API_KEY");
        }
        if (activeKey == null || activeKey.trim().isEmpty()) {
            activeKey = System.getenv("GOOGLE_API_KEY");
        }

        Client.Builder builder = new Client.Builder();
        
        if (activeKey != null && !activeKey.trim().isEmpty()) {
            log.info("Gemini API Client: API key found and configured.");
            builder.apiKey(activeKey);
        } else {
            log.warn("Gemini API Client: No API key provided in application.properties or environment variables (GEMINI_API_KEY / GOOGLE_API_KEY). Calls will fail unless Application Default Credentials (ADC) are set.");
        }

        // Configure connection timeouts
        HttpOptions httpOptions = HttpOptions.builder()
                .timeout(timeoutMs)
                .build();
        builder.httpOptions(httpOptions);

        return builder.build();
    }

    @Bean
    public ObjectMapper objectMapper() {
        return new ObjectMapper();
    }
}
