package com.codebaseai.config;

import com.codebaseai.dto.ChatRequest;
import com.codebaseai.exception.AiException;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.lang.reflect.Type;
import org.springframework.core.MethodParameter;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpInputMessage;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.RequestBodyAdviceAdapter;

@ControllerAdvice
public class ChatBodyLimit extends RequestBodyAdviceAdapter {
    private static final int MAX_BYTES = 24 * 1024;

    @Override
    public boolean supports(MethodParameter parameter, Type type,
                            Class<? extends HttpMessageConverter<?>> converter) {
        return type == ChatRequest.class;
    }

    @Override
    public HttpInputMessage beforeBodyRead(HttpInputMessage input, MethodParameter parameter,
                                           Type type, Class<? extends HttpMessageConverter<?>> converter)
            throws IOException {
        // Bound chunked bodies and JSON whitespace before Jackson allocates a question.
        byte[] bytes = input.getBody().readNBytes(MAX_BYTES + 1);
        if (bytes.length > MAX_BYTES) {
            throw new AiException(HttpStatus.valueOf(413), "The JSON request exceeds 24 KiB.");
        }
        return new HttpInputMessage() {
            public InputStream getBody() {
                return new ByteArrayInputStream(bytes);
            }

            public HttpHeaders getHeaders() {
                return input.getHeaders();
            }
        };
    }
}
