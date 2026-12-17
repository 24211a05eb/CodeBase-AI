package com.codebaseai.config;

import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.googleai.GoogleAiGeminiChatModel;
import java.time.Duration;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

@Configuration(proxyBeanMethods = false)
public class GeminiConfig {
    @Bean
    @Nullable ChatModel geminiModel(@Value("${app.gemini.api-key}") String key,
                                   @Value("${app.gemini.model}") String model,
                                   @Value("${app.gemini.timeout}") Duration timeout) {
        if (!StringUtils.hasText(key)) {
            return null;
        }
        return GoogleAiGeminiChatModel.builder()
                .apiKey(key.strip())
                .modelName(model)
                .timeout(timeout)
                .maxRetries(0)
                .maxOutputTokens(4096)
                .logRequestsAndResponses(false)
                .build();
    }
}
