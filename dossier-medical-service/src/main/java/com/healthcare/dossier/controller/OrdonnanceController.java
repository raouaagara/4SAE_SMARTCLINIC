package com.healthcare.dossier.controller;

import com.healthcare.dossier.dto.OrdonnanceDTO;
import com.healthcare.dossier.service.OrdonnanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/dossier/{patientId}/ordonnances")
@RequiredArgsConstructor
public class OrdonnanceController {

    private final OrdonnanceService service;

    @GetMapping
    public ResponseEntity<List<OrdonnanceDTO>> getAll(@PathVariable Long patientId) {
        return ResponseEntity.ok(service.getByPatient(patientId));
    }

    @PostMapping
    public ResponseEntity<OrdonnanceDTO> create(@PathVariable Long patientId,
                                                 @RequestBody OrdonnanceDTO dto) {
        dto.setPatientId(patientId);
        return ResponseEntity.ok(service.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OrdonnanceDTO> update(@PathVariable Long patientId,
                                                 @PathVariable String id,
                                                 @RequestBody OrdonnanceDTO dto) {
        dto.setPatientId(patientId);
        return ResponseEntity.ok(service.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long patientId,
                                        @PathVariable String id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
