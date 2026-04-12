package com.healthcare.dossier.messaging;
import com.healthcare.dossier.config.RabbitMQConfig;
import com.healthcare.dossier.entity.Ordonnance;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import java.util.HashMap;
import java.util.Map;
@Component
@RequiredArgsConstructor
@Slf4j
public class OrdonnanceEventProducer {
    private final RabbitTemplate rabbitTemplate;
    public void publishOrdonnanceCreated(Ordonnance ordonnance) {
        Map<String, Object> event = new HashMap<>();
        event.put("ordonnanceId",  ordonnance.getId());
        event.put("patientId",     ordonnance.getPatientId());
        event.put("doctorId",      ordonnance.getDoctorId());
        event.put("medecinNom",    ordonnance.getMedecinNom() != null ? ordonnance.getMedecinNom() : "Votre medecin");
        event.put("medicament",    ordonnance.getMedicament());
        event.put("renouvellable", ordonnance.getRenouvellable());
        rabbitTemplate.convertAndSend(RabbitMQConfig.DOSSIER_EXCHANGE, RabbitMQConfig.ORDONNANCE_ROUTING_KEY, event);
        log.info("[RabbitMQ] Event ordonnance.created published for patient: {}", ordonnance.getPatientId());
    }
}
