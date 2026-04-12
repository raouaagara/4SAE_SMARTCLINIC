package com.healthcare.dossier.service;

import com.healthcare.dossier.dto.DocumentDTO;
import com.healthcare.dossier.entity.Document;
import com.healthcare.dossier.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.time.LocalDate;
import java.util.Base64;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository repo;

    public List<DocumentDTO> getByPatient(Long patientId) {
        return repo.findByPatientIdOrderByDateUploadDesc(patientId)
                   .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public DocumentDTO upload(Long patientId, Long doctorId, String medecinNom,
                              String nom, Document.DocumentType type,
                              MultipartFile file) throws IOException {
        String base64 = Base64.getEncoder().encodeToString(file.getBytes());
        Document d = Document.builder()
            .patientId(patientId).doctorId(doctorId).medecinNom(medecinNom)
            .nom(nom).type(type).contenu(base64)
            .mimeType(file.getContentType()).taille(file.getSize())
            .dateUpload(LocalDate.now())
            .build();
        return toDTO(repo.save(d));
    }

    public byte[] download(String id) {
        String base64 = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Document not found: " + id))
            .getContenu();
        return Base64.getDecoder().decode(base64);
    }

    public void delete(String id) { repo.deleteById(id); }

    private DocumentDTO toDTO(Document d) {
        return DocumentDTO.builder()
            .id(d.getId()).patientId(d.getPatientId()).doctorId(d.getDoctorId())
            .medecinNom(d.getMedecinNom()).nom(d.getNom()).type(d.getType())
            .mimeType(d.getMimeType()).taille(d.getTaille())
            .dateUpload(d.getDateUpload()).build();
    }
}
