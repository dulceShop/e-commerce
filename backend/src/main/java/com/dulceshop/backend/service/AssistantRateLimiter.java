package com.dulceshop.backend.service;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;

// Limitation de débit en mémoire : 20 messages par utilisateur sur 10 minutes glissantes.
@Component
@ConditionalOnProperty(name = "app.assistant.enabled", havingValue = "true")
public class AssistantRateLimiter {

    static final int MAX_MESSAGES = 20;
    static final Duration WINDOW = Duration.ofMinutes(10);
    private static final int MAX_TRACKED_USERS = 1000;

    private final Clock clock;
    private final ConcurrentHashMap<String, Deque<Instant>> hits = new ConcurrentHashMap<>();

    public AssistantRateLimiter() {
        this(Clock.systemUTC());
    }

    AssistantRateLimiter(Clock clock) {
        this.clock = clock;
    }

    public boolean allow(String userKey) {
        Instant now = clock.instant();
        Instant cutoff = now.minus(WINDOW);

        var allowed = new java.util.concurrent.atomic.AtomicBoolean(false);
        hits.compute(userKey, (key, deque) -> {
            Deque<Instant> timestamps = deque == null ? new ArrayDeque<>() : deque;
            synchronized (timestamps) {
                while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(cutoff)) {
                    timestamps.pollFirst();
                }
                if (timestamps.size() < MAX_MESSAGES) {
                    timestamps.addLast(now);
                    allowed.set(true);
                }
            }
            return timestamps;
        });

        if (hits.size() > MAX_TRACKED_USERS) {
            hits.entrySet().removeIf(entry -> {
                synchronized (entry.getValue()) {
                    return entry.getValue().isEmpty()
                            || (entry.getValue().peekLast() != null
                            && entry.getValue().peekLast().isBefore(cutoff));
                }
            });
        }

        return allowed.get();
    }
}
