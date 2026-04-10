package com.healthcare.doctor.controller;

import com.healthcare.doctor.dto.DoctorDTO;
import com.healthcare.doctor.dto.DoctorSyncRequest;
import com.healthcare.doctor.service.DoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;

    @GetMapping
    public ResponseEntity<List<DoctorDTO>> getAll() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DoctorDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorById(id));
    }

    @PostMapping
    public ResponseEntity<DoctorDTO> create(@RequestBody DoctorDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.createDoctor(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DoctorDTO> update(@PathVariable Long id, @RequestBody DoctorDTO dto) {
        return ResponseEntity.ok(doctorService.updateDoctor(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        doctorService.deleteDoctor(id);
        return ResponseEntity.noContent().build();
    }

    // ✅ Sync depuis Keycloak — mapping corrigé (pas de double /doctors)
    @PostMapping("/keycloak-sync")
    public ResponseEntity<DoctorDTO> syncFromKeycloak(@RequestBody DoctorSyncRequest request) {
        return ResponseEntity.ok(doctorService.syncFromKeycloak(request));
    }

    // ✅ Médecin connecté
    @GetMapping("/me")
    public ResponseEntity<DoctorDTO> getMe(Authentication auth) {
        String keycloakId = auth.getName();
        return ResponseEntity.ok(doctorService.findByKeycloakId(keycloakId));
    }
}