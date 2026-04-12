package com.healthcare.dossier.dto;

import com.healthcare.dossier.entity.Ordonnance.OrdonnanceStatus;
import lombok.*;
import java.time.LocalDate;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OrdonnanceDTO {
    private String id;
    private Long patientId;
    private Long doctorId;
    private String medecinNom;
    private String medicament;
    private String posologie;
    private String duree;
    private LocalDate datePrescription;
    private LocalDate dateExpiration;
    private Boolean renouvellable;
    private OrdonnanceStatus statut;
}
