package com.dulceshop.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String from;
    private final boolean enabled;

    public EmailService(
            JavaMailSender mailSender,
            @Value("${app.mail.from}") String from,
            @Value("${app.mail.enabled:true}") boolean enabled) {
        this.mailSender = mailSender;
        this.from = from;
        this.enabled = enabled;
    }

    public void sendPlainText(String to, String subject, String text) {
        if (!enabled) {
            log.info("E-mail désactivé (non envoyé) : sujet='{}'", subject);
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);

        try {
            mailSender.send(message);
            log.info("E-mail envoyé : sujet='{}'", subject);
        } catch (Exception ex) {
            // On ne journalise jamais le contenu sensible ni les identifiants SMTP.
            log.warn("Échec d'envoi de l'e-mail : sujet='{}'", subject);
            throw new IllegalStateException("Impossible d'envoyer l'e-mail.", ex);
        }
    }
}
