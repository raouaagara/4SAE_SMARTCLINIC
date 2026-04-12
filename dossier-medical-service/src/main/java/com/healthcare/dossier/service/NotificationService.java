package com.healthcare.dossier.service;

import com.healthcare.dossier.dto.NotificationDTO;
import com.healthcare.dossier.entity.Notification;
import com.healthcare.dossier.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository repo;

    public List<NotificationDTO> getByPatient(Long patientId) {
        return repo.findByPatientIdOrderByDateCreationDesc(patientId)
                   .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public long countUnread(Long patientId) {
        return repo.countByPatientIdAndLuFalse(patientId);
    }

    public NotificationDTO create(NotificationDTO dto) {
        Notification n = Notification.builder()
            .patientId(dto.getPatientId()).message(dto.getMessage())
            .type(dto.getType() != null ? dto.getType() : Notification.NotificationType.INFO)
            .lu(false).dateCreation(LocalDateTime.now())
            .icon(dto.getIcon()).color(dto.getColor())
            .build();
        return toDTO(repo.save(n));
    }

    public NotificationDTO markAsRead(String id) {
        Notification n = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Notification not found: " + id));
        n.setLu(true);
        return toDTO(repo.save(n));
    }

    public void markAllAsRead(Long patientId) {
        List<Notification> unread = repo.findByPatientIdAndLuFalse(patientId);
        unread.forEach(n -> n.setLu(true));
        repo.saveAll(unread);
    }

    public void delete(String id) { repo.deleteById(id); }

    private NotificationDTO toDTO(Notification n) {
        return NotificationDTO.builder()
            .id(n.getId()).patientId(n.getPatientId()).message(n.getMessage())
            .type(n.getType()).lu(n.getLu()).dateCreation(n.getDateCreation())
            .icon(n.getIcon()).color(n.getColor()).build();
    }
}
