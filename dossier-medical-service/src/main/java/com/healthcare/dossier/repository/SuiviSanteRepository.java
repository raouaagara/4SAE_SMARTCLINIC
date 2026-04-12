package com.healthcare.dossier.repository;

import com.healthcare.dossier.entity.SuiviSante;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface SuiviSanteRepository extends MongoRepository<SuiviSante, String> {
    List<SuiviSante> findByPatientIdOrderByDateDesc(Long patientId);
}
