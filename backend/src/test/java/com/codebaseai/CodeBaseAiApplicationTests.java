package com.codebaseai;

import com.codebaseai.service.AiService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = "app.gemini.api-key=")
class CodeBaseAiApplicationTests {
    @Autowired WebApplicationContext context;
    private MockMvc mvc;

    @BeforeEach
    void setup() {
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private ResultActions send(String json) throws Exception {
        return mvc.perform(post("/api/ai/chat").contentType("application/json").content(json));
    }

    @Test
    void startsAndReportsMissingConfiguration() throws Exception {
        assertThat(context.getBean(AiService.class)).isNotNull();
        send("""
                {"question":"What is an object?","mode":"BEGINNER"}
                """).andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message", containsString("GEMINI_API_KEY")));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "", "{", "{}", "null",
            "{\"question\":\"  \",\"mode\":\"BEGINNER\"}",
            "{\"question\":\"Hello\"}",
            "{\"question\":\"Test\",\"mode\":\"UNKNOWN\"}",
            "{\"question\":true,\"mode\":\"BEGINNER\"}",
            "{\"question\":42,\"mode\":\"BEGINNER\"}",
            "{\"question\":\"Test\",\"mode\":1}",
            "{\"question\":\"Test\",\"mode\":\"BEGINNER\",\"repo\":\"private\"}",
            "{\"question\":\"Test\",\"mode\":\"BEGINNER\"} {}"
    })
    void rejectsInvalidRequests(String body) throws Exception {
        send(body).andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void enforcesCharacterAndByteLimits() throws Exception {
        String template = "{\"question\":\"%s\",\"mode\":\"VISUAL\"}";
        send(template.formatted("a".repeat(4001))).andExpect(status().isBadRequest());
        send(template.formatted("a".repeat(4000))).andExpect(status().isServiceUnavailable());
        send(template.formatted("Hi") + " ".repeat(24576)).andExpect(status().is(413));
    }

    @Test
    void acceptsJsonOnly() throws Exception {
        mvc.perform(post("/api/ai/chat").contentType("text/plain").content("test"))
                .andExpect(status().isUnsupportedMediaType());
    }

    @Test
    void corsAllowsViteOnly() throws Exception {
        String origin = "http://127.0.0.1:5187";
        mvc.perform(options("/api/ai/chat").header("Origin", origin)
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "content-type"))
                .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin", origin));
        mvc.perform(options("/api/ai/chat").header("Origin", "https://example.com")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }
}
