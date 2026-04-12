package tn.esprit.emergency.Controllers;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;
import tn.esprit.emergency.Entities.Emergency;
import tn.esprit.emergency.Entities.EmergencyHistory;
import tn.esprit.emergency.Entities.EmergencyStatus;
import tn.esprit.emergency.Services.EmergencyService;

import java.util.List;

@RestController
@RequestMapping("/api/emergencies")
// Alternative to CorsConfig — use this if you need per-controller CORS control
// @CrossOrigin(origins = {"http://localhost:3000", "http://localhost:4200"}, allowCredentials = "true")
public class EmergencyController {

    private final EmergencyService service;

    @Value("${welcome.message:Default Welcome Message}")
    private String welcomeMessage;

    public EmergencyController(EmergencyService service) {
        this.service = service;
    }

    @PostMapping
    public Emergency create(@RequestBody Emergency urgence) {
        return service.create(urgence);
    }

    @GetMapping
    public List<Emergency> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Emergency getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public Emergency update(@PathVariable Long id, @RequestBody Emergency urgence) {
        return service.update(id, urgence);
    }

    @DeleteMapping("/{id}")
    public void archive(@PathVariable Long id) {
        service.archive(id);
    }

    @PutMapping("/{id}/assign-medecin/{medecinId}")
    public Emergency assignMedecin(@PathVariable Long id, @PathVariable Long medecinId) {
        return service.affecterMedecin(id, medecinId);
    }

    @GetMapping("/active")
    public List<Emergency> getNonArchived() {
        return service.getUrgencesNonArchivees();
    }

    // Status workflow
    @PutMapping("/{id}/status")
    public Emergency changeStatus(@PathVariable Long id, @RequestParam EmergencyStatus newStatus) {
        return service.changeStatus(id, newStatus);
    }

    // History
    @GetMapping("/{id}/history")
    public List<EmergencyHistory> getHistory(@PathVariable Long id) {
        return service.getHistory(id);
    }

    @GetMapping("/welcome")
    public String welcome() {
        return welcomeMessage;
    }
}
