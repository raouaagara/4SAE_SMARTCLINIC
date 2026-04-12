package com.healthcare.dossier.dto;

import com.healthcare.dossier.entity.Notification.NotificationType;
import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class NotificationDTO {
    private String id;
    private Long patientId;
    private String message;
    private NotificationType type;
    private Boolean lu;
    private LocalDateTime dateCreation;
    private String icon;
    private String color;
}
