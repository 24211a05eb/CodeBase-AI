package com.codebaseai.service;

import com.codebaseai.dto.ChatRequest;
import com.codebaseai.dto.ChatResponse;
import com.codebaseai.exception.AiException;
import com.codebaseai.model.ExplanationMode;
import dev.langchain4j.data.message.SystemMessage;
import dev.langchain4j.data.message.UserMessage;
import dev.langchain4j.exception.AuthenticationException;
import dev.langchain4j.exception.RateLimitException;
import dev.langchain4j.exception.TimeoutException;
import dev.langchain4j.model.chat.ChatModel;
import java.net.http.HttpTimeoutException;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import tools.jackson.databind.json.JsonMapper;

@Service
public class AiService {
    private static final String GENERAL = """
            You are CodeBase AI. Answer general questions using only the user's message and general knowledge.
            You cannot inspect any repository, uploaded file, previous chat or running application.
            If the user needs project-specific information, explain this limit and ask for a relevant
            non-sensitive excerpt. Never invent source paths, function names, line references or traces.
            Label hypothetical examples clearly. Keep answers focused and use plain text.
            """;

    private final Optional<ChatModel> model;
    private final JsonMapper mapper;

    public AiService(Optional<ChatModel> model, JsonMapper mapper) {
        this.model = model;
        this.mapper = mapper;
    }

    public ChatResponse chat(ChatRequest request) {
        if (!StringUtils.hasText(request.question()) || request.question().length() > ChatRequest.MAX_QUESTION) {
            throw new AiException(HttpStatus.BAD_REQUEST, "Enter a question of up to 4000 characters.");
        }
        ChatModel gemini = model.orElseThrow(() -> new AiException(HttpStatus.SERVICE_UNAVAILABLE,
                "Gemini is not configured. Set GEMINI_API_KEY on the backend and restart Spring Boot."));

        String instructions = switch (request.mode()) {
            case BEGINNER -> "Use simple English and short sections. Explain technical terms with everyday analogies.";
            case DEVELOPER -> "Use precise technical terms and implementation details. Put useful code examples in fenced code blocks.";
            case VISUAL -> """
                    Create 2 to 7 connected steps illustrating the concept. This is an illustration only.
                    Never imply real execution or repository access. Use the flow animation for abstract concepts.
                    Omit codeSnippet unless a short snippet clarifies a step.
                    """;
        };
        var prompt = dev.langchain4j.model.chat.request.ChatRequest.builder()
                .messages(SystemMessage.from(GENERAL + instructions), UserMessage.from(request.question().strip()));
        if (request.mode() == ExplanationMode.VISUAL) {
            prompt.responseFormat(VisualExplanation.FORMAT);
        }

        String text;
        try {
            text = gemini.chat(prompt.build()).aiMessage().text();
        } catch (RuntimeException ex) {
            throw safeFailure(ex);
        }
        if (!StringUtils.hasText(text)) {
            throw new AiException(HttpStatus.BAD_GATEWAY, "Gemini returned no answer. Try rephrasing your question.");
        }
        return request.mode() == ExplanationMode.VISUAL
                ? VisualExplanation.parse(mapper, text)
                : new ChatResponse(text.strip(), request.mode(), null);
    }

    // Provider exceptions may contain request or response details. Never forward or log them.
    private AiException safeFailure(RuntimeException failure) {
        for (Throwable cause = failure; cause != null; cause = cause.getCause()) {
            if (cause instanceof TimeoutException || cause instanceof HttpTimeoutException) {
                return new AiException(HttpStatus.GATEWAY_TIMEOUT, "Gemini took too long to respond. Please retry.");
            }
            if (cause instanceof RateLimitException) {
                return new AiException(HttpStatus.TOO_MANY_REQUESTS, "Gemini's rate limit was reached. Check your quota or try later.");
            }
            if (cause instanceof AuthenticationException) {
                return new AiException(HttpStatus.SERVICE_UNAVAILABLE, "Gemini rejected the backend credentials. Check GEMINI_API_KEY.");
            }
        }
        return new AiException(HttpStatus.BAD_GATEWAY,
                "Gemini could not answer. Check the backend key, model and connection, then retry.");
    }
}
