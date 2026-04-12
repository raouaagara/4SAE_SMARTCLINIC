package org.example.msmedecins.notification;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.from:smartclinic@example.com}")
    private String fromEmail;

    public void sendReminderNotification(String toEmail, String medecinName) {
        if (mailSender == null) {
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Rappel de Rendez-vous - SmartClinic");
            message.setText("Bonjour Dr. " + medecinName + ",\n\n" +
                    "Ceci est un rappel pour votre rendez-vous de demain.\n" +
                    "Veuillez vous préparer en conséquence.\n\n" +
                    "Cordialement,\n" +
                    "SmartClinic");
            mailSender.send(message);
        } catch (Exception e) {
            // Email error handled silently
        }
    }

    public void sendCustomEmail(String toEmail, String subject, String content) {
        if (mailSender == null) {
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(subject);
            message.setText(content);
            mailSender.send(message);
        } catch (Exception e) {
            // Email error handled silently
        }
    }
}
