package com.healthcare.dossier.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
import java.time.LocalDate;

@Document(collection = "documents")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Document {

    @Id
    private String id;

    @Indexed
    private Long patientId;

    private Long doctorId;
    private String medecinNom;
    private String nom;
    private DocumentType type;
    private String contenu; // base64
    private String mimeType;
    private Long taille;
    private LocalDate dateUpload;

    public enum DocumentType { ORDONNANCE, RESULTAT_LABO, COMPTE_RENDU, IMAGERIE, AUTRE }
}
