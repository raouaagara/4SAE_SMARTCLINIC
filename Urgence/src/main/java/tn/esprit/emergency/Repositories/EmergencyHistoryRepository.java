package tn.esprit.emergency.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.esprit.emergency.Entities.EmergencyHistory;

import java.util.List;

@Repository
public interface EmergencyHistoryRepository extends JpaRepository<EmergencyHistory, Long> {
    List<EmergencyHistory> findByEmergencyIdOrderByTimestampDesc(Long emergencyId);
}
