package com.codebaseai.dto;

public record VisualStep(
        int stepNumber,
        String title,
        String simpleExplanation,
        String technicalExplanation,
        String codeSnippet,
        String filePath,
        String functionName,
        Integer startLine,
        Integer endLine,
        String animationType,
        String sourceLabel,
        String destinationLabel) {}
