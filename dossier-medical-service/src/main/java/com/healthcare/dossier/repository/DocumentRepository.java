package com.healthcare.dossier.repository;

import com.healthcare.dossier.entity.Document;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface DocumentRepository extends MongoRepository<Document, String> {
    List<Document> findByPatientIdOrderByDateUploadDesc(Long patientId);
}
