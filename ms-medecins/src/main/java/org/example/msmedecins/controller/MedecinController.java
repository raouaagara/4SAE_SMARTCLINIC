package org.example.msmedecins.controller;

import org.example.msmedecins.dtos.MedecinDTO;
import org.example.msmedecins.dtos.ChargeDTO;
import org.example.msmedecins.services.interfaces.IMedecinService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/medecins")
public class MedecinController {

    @Autowired
    private IMedecinService medecinService;

    // CRUD Endpoints

    @PostMapping
    public ResponseEntity<MedecinDTO> createMedecin(@RequestBody MedecinDTO medecinDTO) {
        MedecinDTO created = medecinService.createMedecin(medecinDTO);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedecinDTO> getMedecinById(@PathVariable Long id) {
        MedecinDTO medecin = medecinService.getMedecinById(id);
        return ResponseEntity.ok(medecin);
    }

    @GetMapping
    public ResponseEntity<Page<MedecinDTO>> getAllMedecins(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MedecinDTO> medecins = medecinService.getAllMedecins(pageable);
        return ResponseEntity.ok(medecins);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MedecinDTO> updateMedecin(@PathVariable Long id, @RequestBody MedecinDTO medecinDTO) {
        MedecinDTO updated = medecinService.updateMedecin(id, medecinDTO);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{id}/statut")
    public ResponseEntity<MedecinDTO> updateStatut(@PathVariable Long id, @RequestParam String statut) {
        MedecinDTO updated = medecinService.updateStatut(id, statut);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/{id}/charge")
    public ResponseEntity<ChargeDTO> calculerChargeMedecin(@PathVariable Long id) {
        ChargeDTO charge = medecinService.calculerChargeMedecin(id);
        return ResponseEntity.ok(charge);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteMedecin(@PathVariable Long id) {
        medecinService.deleteMedecin(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Médecin supprimé avec succès");
        return ResponseEntity.ok(response);
    }

    // Search & Filter Endpoints

    @GetMapping("/search")
    public ResponseEntity<Page<MedecinDTO>> searchMedecins(
            @RequestParam String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MedecinDTO> results = medecinService.searchMedecins(search, pageable);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/specialite/{specialite}")
    public ResponseEntity<Page<MedecinDTO>> getMedecinsBySpecialite(
            @PathVariable String specialite,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MedecinDTO> medecins = medecinService.getMedecinsBySpecialite(specialite, pageable);
        return ResponseEntity.ok(medecins);
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<MedecinDTO> getMedecinByEmail(@PathVariable String email) {
        MedecinDTO medecin = medecinService.getMedecinByEmail(email);
        return ResponseEntity.ok(medecin);
    }

    @GetMapping("/matricule/{matricule}")
    public ResponseEntity<MedecinDTO> getMedecinByMatricule(@PathVariable String matricule) {
        MedecinDTO medecin = medecinService.getMedecinByMatricule(matricule);
        return ResponseEntity.ok(medecin);
    }

    // Business Logic Endpoints

    @GetMapping("/actifs/tous")
    public ResponseEntity<List<MedecinDTO>> getMedecinsActifs() {
        List<MedecinDTO> medecins = medecinService.getMedecinsActifs();
        return ResponseEntity.ok(medecins);
    }

    @GetMapping("/actifs/specialite/{specialite}")
    public ResponseEntity<List<MedecinDTO>> getMedecinsActifsBySpecialite(@PathVariable String specialite) {
        List<MedecinDTO> medecins = medecinService.getMedecinsActifsBySpecialite(specialite);
        return ResponseEntity.ok(medecins);
    }

    @GetMapping("/charge/ordre")
    public ResponseEntity<List<MedecinDTO>> getMedecinsOrderByCharge() {
        List<MedecinDTO> medecins = medecinService.getMedecinsOrderByCharge();
        return ResponseEntity.ok(medecins);
    }

    @GetMapping("/charges/tous")
    public ResponseEntity<List<ChargeDTO>> calculerChargesTousMedecins() {
        List<ChargeDTO> charges = medecinService.calculerChargesTousMedecins();
        return ResponseEntity.ok(charges);
    }

    @GetMapping("/stats/actifs")
    public ResponseEntity<Long> countMedecinsActifs() {
        Long count = medecinService.countMedecinsActifs();
        return ResponseEntity.ok(count);
    }

    @GetMapping("/stats/total")
    public ResponseEntity<Long> countTotalMedecins() {
        Long count = medecinService.countTotalMedecins();
        return ResponseEntity.ok(count);
    }

    @GetMapping("/stats/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalMedecins", medecinService.countTotalMedecins());
        stats.put("medecinActifs", medecinService.countMedecinsActifs());
        stats.put("medecinInactifs", medecinService.countTotalMedecins() - medecinService.countMedecinsActifs());
        return ResponseEntity.ok(stats);
    }

    // Export Endpoints

    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportToExcel() {
        byte[] excelData = medecinService.exportMedecinsToExcel();
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=medecins.xlsx")
                .body(excelData);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportToCSV() {
        byte[] csvData = medecinService.exportMedecinsToCSV();
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=medecins.csv")
                .body(csvData);
    }

    // Notification Endpoints

    @PostMapping("/{medecinId}/notifications/rappel")
    public ResponseEntity<Map<String, String>> sendReminderNotification(@PathVariable Long medecinId) {
        medecinService.sendReminderNotification(medecinId);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Rappel envoyé avec succès");
        return ResponseEntity.ok(response);
    }

}
