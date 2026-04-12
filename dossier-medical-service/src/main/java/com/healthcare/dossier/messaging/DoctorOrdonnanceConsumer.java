package com.healthcare.dossier.messaging;

import com.healthcare.dossier.config.RabbitMQConfig;
import com.healthcare.dossier.entity.Notification;
import com.healthcare.dossier.entity.Ordonnance;
import com.healthcare.dossier.repository.NotificationRepository;
import com.healthcare.dossier.repository.OrdonnanceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

/**
 * ════════════════════════════════════════════════════════
 *  COMMUNICATION ASYNCHRONE — Scénario 3
 *  Consomme les événements publiés par doctor-service
 *  → Crée l'ordonnance dans le dossier du patient
 *  → Crée une notification pour le patient
 * ════════════════════════════════════════════════════════
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DoctorOrdonnanceConsumer {

    private final OrdonnanceRepository    ordonnanceRepository;
    private final NotificationRepository  notificationRepository;

    @RabbitListener(queues = RabbitMQConfig.ORDONNANCE_DOCTOR_QUEUE)
    public void handleOrdonnanceFromDoctor(Map<String, Object> event) {
        try {
            Long   patientId  = Long.valueOf(event.get("patientId").toString());
            Long   doctorId   = Long.valueOf(event.get("doctorId").toString());
            String medecinNom = event.getOrDefault("medecinNom",  "Votre médecin").toString();
            String medicament = event.get("medicament").toString();
            String posologie  = event.getOrDefault("posologie",   "").toString();
            String duree      = event.getOrDefault("duree",       "").toString();

            // 1. Créer l'ordonnance dans MongoDB
            Ordonnance ordonnance = Ordonnance.builder()
                .patientId(patientId)
                .doctorId(doctorId)
                .medecinNom(medecinNom)
                .medicament(medicament)
                .posologie(posologie)
                .duree(duree)
                .datePrescription(LocalDate.now())
                .renouvellable(false)
                .statut(Ordonnance.OrdonnanceStatus.ACTIVE)
                .build();
            ordonnanceRepository.save(ordonnance);
            log.info("[RabbitMQ] Scénario 3 — Ordonnance créée pour patient: {}", patientId);

            // 2. Créer une notification pour le patient
            String message = String.format(
                "Nouvelle ordonnance reçue : %s — prescrit par %s", medicament, medecinNom
            );
            Notification notification = Notification.builder()
                .patientId(patientId)
                .message(message)
                .type(Notification.NotificationType.ORDONNANCE)
                .lu(false)
                .dateCreation(LocalDateTime.now())
                .icon("pill")
                .color("#8b5cf6")
                .build();
            notificationRepository.save(notification);
            log.info("[RabbitMQ] Scénario 3 — Notification créée pour patient: {}", patientId);

        } catch (Exception e) {
            log.error("[RabbitMQ] Scénario 3 — Erreur: {}", e.getMessage());
        }
    }
}
