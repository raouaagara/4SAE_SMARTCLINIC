package tn.esprit.emergency.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import tn.esprit.emergency.Entities.Emergency;
import tn.esprit.emergency.Entities.EmergencyStatus;
import tn.esprit.emergency.Entities.Priorite;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EmergencyRepository extends JpaRepository<Emergency, Long> {

    List<Emergency> findByArchivedFalse();

    @Query("SELECT e FROM Emergency e WHERE e.priorite = :priorite AND e.statut = :statut AND e.dateCreation < :threshold")
    List<Emergency> findOverdueCritical(@Param("priorite") Priorite priorite,
                                        @Param("statut") EmergencyStatus statut,
                                        @Param("threshold") LocalDateTime threshold);
}
