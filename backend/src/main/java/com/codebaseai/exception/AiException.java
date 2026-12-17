package com.codebaseai.exception;

import org.springframework.http.HttpStatus;

/** Contains only messages safe to display to the caller. */
public class AiException extends RuntimeException {
    private final HttpStatus status;

    public AiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus status() {
        return status;
    }
}
