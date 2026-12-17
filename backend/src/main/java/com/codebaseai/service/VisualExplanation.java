package com.codebaseai.service;

import com.codebaseai.dto.ChatResponse;
import com.codebaseai.dto.VisualStep;
import com.codebaseai.exception.AiException;
import com.codebaseai.model.ExplanationMode;
import dev.langchain4j.model.chat.request.ResponseFormat;
import dev.langchain4j.model.chat.request.ResponseFormatType;
import dev.langchain4j.model.chat.request.json.JsonArraySchema;
import dev.langchain4j.model.chat.request.json.JsonObjectSchema;
import dev.langchain4j.model.chat.request.json.JsonSchema;
import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

final class VisualExplanation {
    private static final List<String> ANIMATIONS = List.of("flow", "request", "response", "call", "update");
    private static final JsonObjectSchema STEP = JsonObjectSchema.builder()
            .addStringProperty("title", "Short step title")
            .addStringProperty("sourceLabel", "Starting concept, up to 30 characters")
            .addStringProperty("destinationLabel", "Resulting concept, up to 30 characters")
            .addStringProperty("simpleExplanation", "One or two plain English sentences")
            .addStringProperty("technicalExplanation", "A concise technical explanation")
            .addStringProperty("codeSnippet", "Optional example code without Markdown fences")
            .addEnumProperty("animationType", ANIMATIONS)
            .required("title", "sourceLabel", "destinationLabel", "simpleExplanation",
                    "technicalExplanation", "animationType")
            .build();

    static final ResponseFormat FORMAT = ResponseFormat.builder()
            .type(ResponseFormatType.JSON)
            .jsonSchema(JsonSchema.builder().name("illustration")
                    .rootElement(JsonObjectSchema.builder()
                            .addStringProperty("answer", "A short overview of the illustration")
                            .addProperty("steps", JsonArraySchema.builder().items(STEP).build())
                            .required("answer", "steps")
                            .build())
                    .build())
            .build();

    static ChatResponse parse(JsonMapper mapper, String content) {
        try {
            JsonNode data = mapper.readTree(content);
            String answer = required(data, "answer", 2000);
            JsonNode items = data.path("steps");
            if (!items.isArray() || items.size() < 2 || items.size() > 7) {
                throw invalid();
            }

            var steps = new ArrayList<VisualStep>();
            for (JsonNode item : items) {
                String animation = required(item, "animationType", 20);
                if (!ANIMATIONS.contains(animation)) {
                    throw invalid();
                }
                JsonNode snippet = item.path("codeSnippet");
                String code = snippet.isString() && !snippet.asString().isBlank()
                        ? required(item, "codeSnippet", 2000) : null;
                // Only a future trusted repository lookup may supply source locations.
                steps.add(new VisualStep(steps.size() + 1, required(item, "title", 160),
                        required(item, "simpleExplanation", 1500),
                        required(item, "technicalExplanation", 2500), code,
                        null, null, null, null, animation,
                        required(item, "sourceLabel", 60), required(item, "destinationLabel", 60)));
            }
            return new ChatResponse(answer, ExplanationMode.VISUAL, steps);
        } catch (JacksonException ex) {
            throw invalid();
        }
    }

    private static String required(JsonNode item, String field, int limit) {
        JsonNode value = item.path(field);
        if (!value.isString() || value.asString().isBlank() || value.asString().length() > limit) {
            throw invalid();
        }
        return value.asString().strip();
    }

    private static AiException invalid() {
        return new AiException(HttpStatus.BAD_GATEWAY,
                "Gemini returned an incomplete walkthrough. Try again or choose Simple Explanation.");
    }
}
