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
        if (to == null || to.isBlank()) {
            return;
        }
        if (!enabled) {
            log.info("E-mail desactive (non envoye) : sujet='{}'", subject);
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);

        try {
            mailSender.send(message);
            log.info("E-mail envoye : sujet='{}'", subject);
        } catch (Exception ex) {
            // On ne journalise jamais le contenu sensible ni les identifiants SMTP.
            log.warn("Echec d'envoi de l'e-mail : sujet='{}'", subject);
        }
    }

    public void sendOrderConfirmation(String to, String name, Long orderId, String total, String address) {
        String greeting = (name == null || name.isBlank()) ? "Bonjour" : "Bonjour " + name;
        sendPlainText(to,
                "Confirmation de votre commande #" + orderId + " - DulceShop",
                greeting + ",\n\n"
                        + "Nous avons bien recu votre commande #" + orderId + ".\n"
                        + "Total : " + total + " MAD\n"
                        + "Adresse de livraison : " + address + "\n\n"
                        + "Merci pour votre confiance.\nL'equipe DulceShop");
    }

    public void sendOrderStatus(String to, String name, Long orderId, String statusLabel) {
        String greeting = (name == null || name.isBlank()) ? "Bonjour" : "Bonjour " + name;
        sendPlainText(to,
                "Mise a jour de votre commande #" + orderId + " - DulceShop",
                greeting + ",\n\n"
                        + "Le statut de votre commande #" + orderId + " a change : " + statusLabel + ".\n\n"
                        + "L'equipe DulceShop");
    }

    public void sendOrderCancellation(String to, String name, Long orderId) {
        String greeting = (name == null || name.isBlank()) ? "Bonjour" : "Bonjour " + name;
        sendPlainText(to,
                "Annulation de votre commande #" + orderId + " - DulceShop",
                greeting + ",\n\n"
                        + "Votre commande #" + orderId + " a bien ete annulee.\n"
                        + "Si un paiement avait ete effectue, il sera rembourse.\n\n"
                        + "L'equipe DulceShop");
    }

    public void sendSellerRequestApproved(String to, String name, String shopName) {
        String greeting = (name == null || name.isBlank()) ? "Bonjour" : "Bonjour " + name;
        sendPlainText(to,
                "Votre demande de boutique est acceptee - DulceShop",
                greeting + ",\n\n"
                        + "Bonne nouvelle : votre demande pour la boutique \"" + shopName + "\" a ete acceptee.\n"
                        + "Vous pouvez maintenant acceder a votre espace vendeur.\n\n"
                        + "L'equipe DulceShop");
    }

    public void sendSellerRequestRejected(String to, String name, String shopName) {
        String greeting = (name == null || name.isBlank()) ? "Bonjour" : "Bonjour " + name;
        sendPlainText(to,
                "Votre demande de boutique - DulceShop",
                greeting + ",\n\n"
                        + "Votre demande pour la boutique \"" + shopName + "\" n'a pas ete acceptee pour le moment.\n"
                        + "Vous pouvez soumettre une nouvelle demande depuis votre compte.\n\n"
                        + "L'equipe DulceShop");
    }
}
