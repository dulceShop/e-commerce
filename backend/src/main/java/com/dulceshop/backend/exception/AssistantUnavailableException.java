package com.dulceshop.backend.exception;

public class AssistantUnavailableException extends RuntimeException {

    public AssistantUnavailableException() {
        super("Assistant indisponible.");
    }
}
