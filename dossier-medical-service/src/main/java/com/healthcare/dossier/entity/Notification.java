package com.healthcare.dossier.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
import java.time.LocalDateTime;

@Document(collection = "notifications")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification {

    @Id
    private String id;

    @Indexed
    private Long patientId;

    private String message;
    private NotificationType type = NotificationType.INFO;
    private Boolean lu = false;
    private LocalDateTime dateCreation;
    private String icon;
    private String color;

    public enum NotificationType { RDV, ORDONNANCE, TRAITEMENT, INFO, ALERTE, MEDICAMENT, MESSAGE }
}
