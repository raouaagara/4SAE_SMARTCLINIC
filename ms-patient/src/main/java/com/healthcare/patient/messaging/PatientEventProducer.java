package com.healthcare.patient.messaging;
import com.healthcare.patient.config.RabbitMQConfig;
import com.healthcare.patient.entity.Patient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import java.util.HashMap;
import java.util.Map;
/**
 * ════════════════════════════════════════════════════════
 *  COMMUNICATION ASYNCHRONE via RabbitMQ
 *  Scénario : Patient créé → notifie Doctor Service
 *  → Doctor Service reçoit l'événement et incrémente
 *    le compteur de patients du médecin concerné.
 * ════════════════════════════════════════════════════════
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PatientEventProducer {
    private final RabbitTemplate rabbitTemplate;
    public void publishPatientCreated(Patient patient) {
        Map<String, Object> event = new HashMap<>();
        event.put("patientId",   patient.getId());
        event.put("patientName", patient.getFirstName() + " " + patient.getLastName());
        event.put("doctorId",    patient.getDoctorId());
        rabbitTemplate.convertAndSend(
            RabbitMQConfig.PATIENT_EXCHANGE,
            RabbitMQConfig.PATIENT_ROUTING_KEY,
            event
        );
        log.info("[RabbitMQ] Event 'patient.created' published for patient: {}", patient.getId());
    }
}
