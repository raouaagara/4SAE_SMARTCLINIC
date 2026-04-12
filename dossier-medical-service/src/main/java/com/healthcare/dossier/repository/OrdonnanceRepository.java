package com.healthcare.dossier.repository;

import com.healthcare.dossier.entity.Ordonnance;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface OrdonnanceRepository extends MongoRepository<Ordonnance, String> {
    List<Ordonnance> findByPatientIdOrderByDatePrescriptionDesc(Long patientId);
}
