package com.healthcare.dossier.controller;

import com.healthcare.dossier.dto.SuiviSanteDTO;
import com.healthcare.dossier.service.SuiviSanteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/dossier/{patientId}/suivi-sante")
@RequiredArgsConstructor
public class SuiviSanteController {

    private final SuiviSanteService service;

    @GetMapping
    public ResponseEntity<List<SuiviSanteDTO>> getAll(@PathVariable Long patientId) {
        return ResponseEntity.ok(service.getByPatient(patientId));
    }

    @PostMapping
    public ResponseEntity<SuiviSanteDTO> create(@PathVariable Long patientId,
                                                 @RequestBody SuiviSanteDTO dto) {
        dto.setPatientId(patientId);
        return ResponseEntity.ok(service.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SuiviSanteDTO> update(@PathVariable Long patientId,
                                                  @PathVariable String id,
                                                  @RequestBody SuiviSanteDTO dto) {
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
