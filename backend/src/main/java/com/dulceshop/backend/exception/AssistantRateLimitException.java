package com.dulceshop.backend.exception;

public class AssistantRateLimitException extends RuntimeException {

    public AssistantRateLimitException() {
        super("Limite de messages atteinte.");
    }
}
