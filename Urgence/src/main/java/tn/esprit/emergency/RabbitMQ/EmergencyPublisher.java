package tn.esprit.emergency.RabbitMQ;

import lombok.AllArgsConstructor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;
import tn.esprit.emergency.Entities.Emergency;
import tn.esprit.emergency.Entities.EmergencyStatus;

@Service
@AllArgsConstructor
public class EmergencyPublisher {

    private final RabbitTemplate rabbitTemplate;

    public void sendNewEmergency(Emergency emergency) {
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.KEY_NEW, emergency);
        System.out.println("[RabbitMQ] New emergency: " + emergency.getId());
    }

    public void sendCriticalEmergency(Emergency emergency) {
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.KEY_CRITICAL, emergency);
        System.out.println("[RabbitMQ] CRITICAL emergency: " + emergency.getId());
    }

    public void sendStatusChange(Long emergencyId, EmergencyStatus oldStatus, EmergencyStatus newStatus) {
        String payload = "Emergency #" + emergencyId + " : " + oldStatus + " → " + newStatus;
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.KEY_STATUS, payload);
        System.out.println("[RabbitMQ] Status change: " + payload);
    }

    public void sendSlaAlert(Emergency emergency) {
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.KEY_SLA_ALERT, emergency);
        System.out.println("[RabbitMQ] SLA ALERT for emergency: " + emergency.getId());
    }
}
