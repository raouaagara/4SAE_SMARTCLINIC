package com.healthcare.dossier.controller;

import com.healthcare.dossier.dto.NotificationDTO;
import com.healthcare.dossier.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dossier/{patientId}/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService service;

    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getAll(@PathVariable Long patientId) {
        return ResponseEntity.ok(service.getByPatient(patientId));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> countUnread(@PathVariable Long patientId) {
        return ResponseEntity.ok(Map.of("count", service.countUnread(patientId)));
    }

    @PostMapping
    public ResponseEntity<NotificationDTO> create(@PathVariable Long patientId,
                                                   @RequestBody NotificationDTO dto) {
        dto.setPatientId(patientId);
        return ResponseEntity.ok(service.create(dto));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationDTO> markAsRead(@PathVariable Long patientId,
                                                       @PathVariable String id) {
        return ResponseEntity.ok(service.markAsRead(id));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(@PathVariable Long patientId) {
        service.markAllAsRead(patientId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long patientId,
                                        @PathVariable String id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
