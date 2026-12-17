package com.codebaseai.dto;

import com.codebaseai.model.ExplanationMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ChatRequest(
        @NotBlank(message = "Enter a question.")
        @Size(max = MAX_QUESTION, message = "Keep the question within 4000 characters.") String question,
        @NotNull(message = "Choose BEGINNER, DEVELOPER or VISUAL.") ExplanationMode mode) {
    public static final int MAX_QUESTION = 4000;
}
