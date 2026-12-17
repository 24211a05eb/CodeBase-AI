package com.codebaseai.dto;

import com.codebaseai.model.ExplanationMode;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

public record ChatResponse(
        String answer,
        ExplanationMode mode,
        @JsonInclude(JsonInclude.Include.NON_NULL) List<VisualStep> steps) {}
