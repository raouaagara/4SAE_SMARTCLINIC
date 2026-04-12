package com.healthcare.dossier.dto;

import com.healthcare.dossier.entity.Document.DocumentType;
import lombok.*;
import java.time.LocalDate;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DocumentDTO {
    private String id;
    private Long patientId;
    private Long doctorId;
    private String medecinNom;
    private String nom;
    private DocumentType type;
    private String mimeType;
    private Long taille;
    private LocalDate dateUpload;
}
