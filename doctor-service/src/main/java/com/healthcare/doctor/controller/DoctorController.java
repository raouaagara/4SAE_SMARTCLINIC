package com.healthcare.doctor.controller;
import com.healthcare.doctor.dto.DoctorDTO;
import com.healthcare.doctor.dto.DoctorSyncRequest;
import com.healthcare.doctor.messaging.OrdonnanceEventProducer;
import com.healthcare.doctor.service.DoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/doctors")
@RequiredArgsConstructor
public class DoctorController {
    private final DoctorService doctorService;
    private final OrdonnanceEventProducer ordonnanceEventProducer;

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
    @PostMapping("/keycloak-sync")
    public ResponseEntity<DoctorDTO> syncFromKeycloak(@RequestBody DoctorSyncRequest request) {
        return ResponseEntity.ok(doctorService.syncFromKeycloak(request));
    }

    /**
     * Scénario 3 — doctor-service → dossier-medical-service via RabbitMQ
     * Le médecin prescrit une ordonnance → événement publié → dossier créé automatiquement
     */
    @PostMapping("/{doctorId}/ordonnance")
    public ResponseEntity<Map<String, String>> prescrireOrdonnance(
            @PathVariable Long doctorId,
            @RequestBody Map<String, Object> body) {

        Long patientId   = Long.valueOf(body.get("patientId").toString());
        String medecinNom  = body.getOrDefault("medecinNom",  "Dr. Inconnu").toString();
        String medicament  = body.get("medicament").toString();
        String posologie   = body.getOrDefault("posologie",   "").toString();
        String duree       = body.getOrDefault("duree",       "").toString();

        ordonnanceEventProducer.publishOrdonnanceCreated(
            patientId, doctorId, medecinNom, medicament, posologie, duree
        );

        return ResponseEntity.ok(Map.of(
            "status",  "published",
            "message", "Ordonnance envoyée au dossier médical du patient " + patientId
        ));
    }
}