package com.healthcare.dossier.messaging;
import com.healthcare.dossier.config.RabbitMQConfig;
import com.healthcare.dossier.entity.Notification;
import com.healthcare.dossier.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.Map;
@Component
@RequiredArgsConstructor
@Slf4j
public class OrdonnanceEventConsumer {
    private final NotificationRepository notificationRepository;
    @RabbitListener(queues = RabbitMQConfig.ORDONNANCE_QUEUE)
    public void handleOrdonnanceCreated(Map<String, Object> event) {
        try {
            Long patientId = Long.valueOf(event.get("patientId").toString());
            String medicament = event.get("medicament").toString();
            String medecinNom = event.get("medecinNom") != null ? event.get("medecinNom").toString() : "Votre medecin";
            Boolean renouvellable = event.get("renouvellable") != null && Boolean.parseBoolean(event.get("renouvellable").toString());
            String message = String.format("Nouvelle ordonnance : %s prescrit par %s.%s", medicament, medecinNom, renouvellable ? " (Renouvelable)" : "");
            Notification notification = Notification.builder()
                .patientId(patientId).message(message)
                .type(Notification.NotificationType.ORDONNANCE)
                .lu(false).dateCreation(LocalDateTime.now())
                .icon("pill").color("#8b5cf6").build();
            notificationRepository.save(notification);
            log.info("[RabbitMQ] Notification creee pour patient: {}", patientId);
        } catch (Exception e) {
            log.error("[RabbitMQ] Erreur: {}", e.getMessage());
        }
    }
}
