package com.healthcare.doctor.messaging;

import com.healthcare.doctor.config.RabbitMQConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

/**
 * ════════════════════════════════════════════════════════
 *  COMMUNICATION ASYNCHRONE — Scénario 3
 *  doctor-service → RabbitMQ → dossier-medical-service
 *  Quand un médecin crée une ordonnance, l'événement est
 *  publié et dossier-medical-service crée automatiquement
 *  l'ordonnance dans le dossier du patient.
 * ════════════════════════════════════════════════════════
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class OrdonnanceEventProducer {

    private final RabbitTemplate rabbitTemplate;

    public void publishOrdonnanceCreated(Long patientId, Long doctorId, String medecinNom,
                                          String medicament, String posologie, String duree) {
        Map<String, Object> event = new HashMap<>();
        event.put("patientId",         patientId);
        event.put("doctorId",          doctorId);
        event.put("medecinNom",        medecinNom != null ? medecinNom : "Votre médecin");
        event.put("medicament",        medicament);
        event.put("posologie",         posologie);
        event.put("duree",             duree);
        event.put("datePrescription",  LocalDate.now().toString());
        event.put("renouvellable",     false);

        rabbitTemplate.convertAndSend(
            RabbitMQConfig.DOCTOR_EXCHANGE,
            RabbitMQConfig.ORDONNANCE_DOCTOR_KEY,
            event
        );
        log.info("[RabbitMQ] Scénario 3 — ordonnance.doctor.created publié pour patient: {}", patientId);
    }
}
