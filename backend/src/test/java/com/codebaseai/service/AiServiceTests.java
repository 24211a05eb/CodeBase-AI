package com.codebaseai.service;

import com.codebaseai.controller.AiController;
import com.codebaseai.exception.ApiExceptionHandler;
import com.sun.net.httpserver.HttpServer;
import dev.langchain4j.model.googleai.GoogleAiGeminiChatModel;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Exercise the real provider adapter against an isolated HTTP stub. No key or network access needed.
class AiServiceTests {
    private final JsonMapper json = JsonMapper.builder().build();
    private final String marker = UUID.randomUUID().toString();
    private HttpServer server;
    private volatile String payload;
    private volatile boolean authenticated;

    @BeforeEach
    void start() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.start();
    }

    @AfterEach
    void stop() {
        server.stop(0);
    }

    private MockMvc client(Duration timeout) {
        var model = GoogleAiGeminiChatModel.builder()
                .baseUrl("http://127.0.0.1:" + server.getAddress().getPort())
                .apiKey(marker).modelName("test-model").maxRetries(0).timeout(timeout).build();
        var service = new AiService(Optional.of(model), json);
        return MockMvcBuilders.standaloneSetup(new AiController(service))
                .setControllerAdvice(new ApiExceptionHandler()).build();
    }

    private void reply(int code, String text) {
        server.createContext("/models/test-model:generateContent", exchange -> {
            try (exchange) {
                authenticated = marker.equals(exchange.getRequestHeaders().getFirst("x-goog-api-key"));
                payload = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                String body = code == 200 ? """
                        {"candidates":[{"content":{"role":"model","parts":[{"text":%s}]},"finishReason":"STOP"}],
                         "usageMetadata":{"promptTokenCount":10,"candidatesTokenCount":5,"totalTokenCount":15}}
                        """.formatted(json.writeValueAsString(text)) : text;
                byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(code, bytes.length);
                exchange.getResponseBody().write(bytes);
            }
        });
    }

    private ResultActions ask(String mode) throws Exception {
        return client(Duration.ofSeconds(4)).perform(post("/api/ai/chat").contentType("application/json")
                .content(json.writeValueAsString(Map.of("question", "  Explain REST  ", "mode", mode))));
    }

    @Test
    void sendsOneQuestionAndChangesSystemInstructions() throws Exception {
        reply(200, "A generated explanation");
        ask("BEGINNER").andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").value("A generated explanation"))
                .andExpect(jsonPath("$.mode").value("BEGINNER"))
                .andExpect(jsonPath("$.steps").doesNotExist());
        assertThat(authenticated).isTrue();
        assertThat(payload).contains("simple English", "Explain REST", "cannot inspect").doesNotContain(marker);
        assertThat(json.readTree(payload).path("contents").size()).isEqualTo(1);
        ask("DEVELOPER").andExpect(status().isOk()).andExpect(jsonPath("$.mode").value("DEVELOPER"));
        assertThat(payload).contains("implementation details").doesNotContain("simple English");
    }

    @Test
    void sendsJsonSchemaAndNeverAcceptsModelSourceReferences() throws Exception {
        String step = """
                {"stepNumber":77,"title":"Read","simpleExplanation":"Ask for data.",
                 "technicalExplanation":"Send GET.","animationType":"request","sourceLabel":"Client",
                 "destinationLabel":"Server","filePath":"made-up","functionName":"fake","startLine":3,"endLine":4}
                """;
        reply(200, "{\"answer\":\"An illustration\",\"steps\":[" + step + "," + step + "]}");
        ask("VISUAL").andExpect(status().isOk()).andExpect(jsonPath("$.mode").value("VISUAL"))
                .andExpect(jsonPath("$.steps[1].stepNumber").value(2))
                .andExpect(jsonPath("$.steps[0].simpleExplanation").value("Ask for data."))
                .andExpect(jsonPath("$.steps[0].filePath").isEmpty())
                .andExpect(jsonPath("$.steps[0].functionName").isEmpty())
                .andExpect(jsonPath("$.steps[0].startLine").isEmpty())
                .andExpect(jsonPath("$.steps[0].endLine").isEmpty());
        assertThat(payload).contains("application/json", "simpleExplanation", "animationType");
    }

    @Test
    void rejectsIncompleteWalkthroughs() throws Exception {
        reply(200, "{\"answer\":\"Incomplete\",\"steps\":[]}");
        ask("VISUAL").andExpect(status().isBadGateway());
    }

    @Test
    void redactsUpstreamErrors() throws Exception {
        reply(429, "{\"error\":{\"message\":\"" + marker + "\"}}");
        ask("BEGINNER").andExpect(status().isTooManyRequests())
                .andExpect(content().string(not(containsString(marker))));
    }

    @Test
    void translatesTimeouts() throws Exception {
        server.createContext("/", exchange -> {
            try (exchange) {
                Thread.sleep(500);
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
            }
        });
        client(Duration.ofMillis(100)).perform(post("/api/ai/chat").contentType("application/json")
                .content("{\"question\":\"Hi\",\"mode\":\"BEGINNER\"}"))
                .andExpect(status().isGatewayTimeout());
    }
}
