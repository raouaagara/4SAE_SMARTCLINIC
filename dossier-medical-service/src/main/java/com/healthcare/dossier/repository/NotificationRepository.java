package com.healthcare.dossier.repository;

import com.healthcare.dossier.entity.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {
    List<Notification> findByPatientIdOrderByDateCreationDesc(Long patientId);
    List<Notification> findByPatientIdAndLuFalse(Long patientId);
    long countByPatientIdAndLuFalse(Long patientId);
}
