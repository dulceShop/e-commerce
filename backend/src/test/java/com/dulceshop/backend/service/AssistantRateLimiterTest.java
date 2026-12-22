package com.dulceshop.backend.service;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AssistantRateLimiterTest {

    @Test
    void limiteA20MessagesParUtilisateurEtFenetreDe10Minutes() {
        Instant start = Instant.parse("2026-01-01T10:00:00Z");
        MutableClock clock = new MutableClock(start);
        AssistantRateLimiter limiter = new AssistantRateLimiter(clock);

        for (int i = 0; i < AssistantRateLimiter.MAX_MESSAGES; i++) {
            assertTrue(limiter.allow("user@example.com"));
        }
        assertFalse(limiter.allow("user@example.com"));
        // Un autre utilisateur conserve son propre quota.
        assertTrue(limiter.allow("other@example.com"));

        clock.advance(Duration.ofMinutes(11));
        assertTrue(limiter.allow("user@example.com"));
    }

    private static class MutableClock extends Clock {
        private Instant instant;

        MutableClock(Instant instant) {
            this.instant = instant;
        }

        void advance(Duration duration) {
            instant = instant.plus(duration);
        }

        @Override
        public ZoneOffset getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return instant;
        }
    }
}
