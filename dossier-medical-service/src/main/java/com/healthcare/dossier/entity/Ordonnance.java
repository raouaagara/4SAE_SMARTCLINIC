package com.healthcare.dossier.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
import java.time.LocalDate;

@Document(collection = "ordonnances")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Ordonnance {

    @Id
    private String id;

    @Indexed
    private Long patientId;

    private Long doctorId;
    private String medecinNom;
    private String medicament;
    private String posologie;
    private String duree;
    private LocalDate datePrescription;
    private LocalDate dateExpiration;
    private Boolean renouvellable = false;
    private OrdonnanceStatus statut = OrdonnanceStatus.ACTIVE;

    public enum OrdonnanceStatus { ACTIVE, EXPIREE, RENOUVELEE }
}
