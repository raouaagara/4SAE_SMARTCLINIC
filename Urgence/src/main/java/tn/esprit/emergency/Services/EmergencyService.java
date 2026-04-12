package tn.esprit.emergency.Services;

import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import tn.esprit.emergency.Client.MedecinClient;
import tn.esprit.emergency.Entities.*;
import tn.esprit.emergency.RabbitMQ.EmergencyPublisher;
import tn.esprit.emergency.Repositories.EmergencyHistoryRepository;
import tn.esprit.emergency.Repositories.EmergencyRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@AllArgsConstructor
public class EmergencyService implements IEmergencyService {

    private static final long SLA_CRITICAL_MINUTES = 10;
    private static final Long MOCK_DOCTOR_ID = 1L;

    private static final Map<EmergencyStatus, EmergencyStatus> TRANSITIONS = Map.of(
            EmergencyStatus.PENDING,     EmergencyStatus.IN_PROGRESS,
            EmergencyStatus.IN_PROGRESS, EmergencyStatus.TREATED,
            EmergencyStatus.TREATED,     EmergencyStatus.ARCHIVED
    );

    private final EmergencyRepository emergencyRepository;
    private final EmergencyHistoryRepository historyRepository;
    private final EmergencyPublisher publisher;
    private final MedecinClient medecinClient;

    // ─── 1. PRIORITY AUTO-DETECTION ──────────────────────────────────────────

    private Priorite detectPriority(String description) {
        if (description == null) return Priorite.LOW;
        String lower = description.toLowerCase();
        if (lower.contains("chest pain") || lower.contains("heart") || lower.contains("breathing")) {
            return Priorite.CRITICAL;
        }
        if (lower.contains("fracture") || lower.contains("injury")) {
            return Priorite.MEDIUM;
        }
        return Priorite.LOW;
    }

    // ─── 2. STATUS WORKFLOW ───────────────────────────────────────────────────

    @Override
    public Emergency changeStatus(Long id, EmergencyStatus newStatus) {
        Emergency emergency = getById(id);

        if (emergency.isArchived()) {
            throw new IllegalStateException("Cannot modify an archived emergency.");
        }

        EmergencyStatus current = emergency.getStatut();
        EmergencyStatus allowed = TRANSITIONS.get(current);

        if (allowed == null || !allowed.equals(newStatus)) {
            throw new IllegalStateException(
                    "Invalid transition: " + current + " -> " + newStatus +
                    ". Allowed: " + current + " -> " + (allowed != null ? allowed : "none")
            );
        }

        emergency.setStatut(newStatus);
        emergency.setDateMiseAJour(LocalDateTime.now());

        if (newStatus == EmergencyStatus.ARCHIVED) {
            emergency.setArchived(true);
        }

        Emergency saved = emergencyRepository.save(emergency);
        publishSafe(() -> publisher.sendStatusChange(id, current, newStatus));
        saveHistory(id, EmergencyHistory.ActionType.STATUS_CHANGE);
        return saved;
    }

    // ─── 3. AUTO DOCTOR ASSIGNMENT ───────────────────────────────────────────

    @Override
    public Emergency assignDoctorAutomatically(Emergency emergency) {
        Long doctorId;
        try {
            medecinClient.getMedecinById(MOCK_DOCTOR_ID);
            doctorId = MOCK_DOCTOR_ID;
        } catch (Exception e) {
            log.warn("Feign unavailable, using mock doctor ID: {}", MOCK_DOCTOR_ID);
            doctorId = MOCK_DOCTOR_ID;
        }
        emergency.setMedecinId(doctorId);
        Emergency saved = emergencyRepository.save(emergency);
        saveHistory(saved.getId(), EmergencyHistory.ActionType.ASSIGN);
        return saved;
    }

    // ─── 4. SLA MANAGEMENT ───────────────────────────────────────────────────

    @Override
    @Scheduled(fixedRate = 60000)
    public void checkSlaViolations() {
        LocalDateTime threshold = LocalDateTime.now().minusMinutes(SLA_CRITICAL_MINUTES);
        List<Emergency> overdue = emergencyRepository.findOverdueCritical(
                Priorite.CRITICAL, EmergencyStatus.PENDING, threshold);

        for (Emergency e : overdue) {
            e.setStatut(EmergencyStatus.DELAYED);
            e.setDelayed(true);
            e.setDateMiseAJour(LocalDateTime.now());
            emergencyRepository.save(e);
            publishSafe(() -> publisher.sendSlaAlert(e));
            saveHistory(e.getId(), EmergencyHistory.ActionType.STATUS_CHANGE);
        }
    }

    // ─── 6. HISTORY / AUDIT ──────────────────────────────────────────────────

    private void saveHistory(Long emergencyId, EmergencyHistory.ActionType action) {
        historyRepository.save(EmergencyHistory.builder()
                .emergencyId(emergencyId)
                .action(action)
                .user("system")
                .timestamp(LocalDateTime.now())
                .build());
    }

    @Override
    public List<EmergencyHistory> getHistory(Long emergencyId) {
        return historyRepository.findByEmergencyIdOrderByTimestampDesc(emergencyId);
    }

    // ─── HELPER: safe RabbitMQ publish (won't crash if broker is down) ────────

    private void publishSafe(Runnable action) {
        try {
            action.run();
        } catch (Exception e) {
            log.warn("RabbitMQ unavailable, skipping publish: {}", e.getMessage());
        }
    }

    // ─── CRUD ─────────────────────────────────────────────────────────────────

    @Override
    public Emergency create(Emergency urgence) {
        urgence.setPriorite(detectPriority(urgence.getDescription()));
        urgence.setStatut(EmergencyStatus.PENDING);
        urgence.setDateCreation(LocalDateTime.now());
        urgence.setDateMiseAJour(LocalDateTime.now());

        Emergency saved = emergencyRepository.save(urgence);

        publishSafe(() -> publisher.sendNewEmergency(saved));
        saveHistory(saved.getId(), EmergencyHistory.ActionType.CREATE);

        if (saved.getPriorite() == Priorite.CRITICAL) {
            publishSafe(() -> publisher.sendCriticalEmergency(saved));
            assignDoctorAutomatically(saved);
        }

        return saved;
    }

    @Override
    public Emergency update(Long id, Emergency urgence) {
        Emergency existing = getById(id);
        if (existing.isArchived()) {
            throw new IllegalStateException("Cannot modify an archived emergency.");
        }
        urgence.setId(id);
        urgence.setDateMiseAJour(LocalDateTime.now());
        Emergency saved = emergencyRepository.save(urgence);
        saveHistory(id, EmergencyHistory.ActionType.UPDATE);
        return saved;
    }

    @Override
    public Emergency getById(Long id) {
        return emergencyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Emergency not found: " + id));
    }

    @Override
    public List<Emergency> getAll() {
        return emergencyRepository.findAll();
    }

    @Override
    public void archive(Long id) {
        changeStatus(id, EmergencyStatus.ARCHIVED);
    }

    @Override
    public Emergency affecterMedecin(Long urgenceId, Long medecinId) {
        try {
            medecinClient.getMedecinById(medecinId);
        } catch (Exception e) {
            log.warn("Could not verify medecin {}: {}", medecinId, e.getMessage());
        }
        Emergency emergency = getById(urgenceId);
        if (emergency.isArchived()) {
            throw new IllegalStateException("Cannot modify an archived emergency.");
        }
        emergency.setMedecinId(medecinId);
        emergency.setDateMiseAJour(LocalDateTime.now());
        Emergency saved = emergencyRepository.save(emergency);
        saveHistory(urgenceId, EmergencyHistory.ActionType.ASSIGN);
        return saved;
    }

    @Override
    public List<Emergency> getUrgencesNonArchivees() {
        return emergencyRepository.findByArchivedFalse();
    }
}
