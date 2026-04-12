package tn.esprit.emergency.Services;

import tn.esprit.emergency.Entities.Emergency;
import tn.esprit.emergency.Entities.EmergencyHistory;
import tn.esprit.emergency.Entities.EmergencyStatus;

import java.util.List;

public interface IEmergencyService {

    Emergency create(Emergency urgence);
    List<Emergency> getAll();
    Emergency getById(Long id);
    Emergency update(Long id, Emergency urgence);
    void archive(Long id);
    Emergency affecterMedecin(Long urgenceId, Long medecinId);
    List<Emergency> getUrgencesNonArchivees();

    // Status workflow
    Emergency changeStatus(Long id, EmergencyStatus newStatus);

    // Auto doctor assignment
    Emergency assignDoctorAutomatically(Emergency emergency);

    // SLA check (called by scheduler)
    void checkSlaViolations();

    // History
    List<EmergencyHistory> getHistory(Long emergencyId);
}
