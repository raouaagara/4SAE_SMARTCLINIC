package com.healthcare.doctor.messaging;
import com.healthcare.doctor.config.RabbitMQConfig;
import com.healthcare.doctor.service.DoctorService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import java.util.Map;
@Component
@RequiredArgsConstructor
@Slf4j
public class PatientEventListener {
    private final DoctorService doctorService;
    @RabbitListener(queues = RabbitMQConfig.PATIENT_QUEUE)
    public void handlePatientCreated(Map<String, Object> event) {
        log.info("[RabbitMQ] Event received: {}", event);
        try {
            Long doctorId = Long.valueOf(event.get("doctorId").toString());
            String patientName = event.get("patientName").toString();
            doctorService.incrementPatientCount(doctorId);
            log.info("[RabbitMQ] Patient '{}' -> Doctor {} counter incremented", patientName, doctorId);
        } catch (Exception e) {
            log.error("[RabbitMQ] Error: {}", e.getMessage());
        }
    }
}
