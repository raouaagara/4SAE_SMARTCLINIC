package com.healthcare.dossier.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
import java.time.LocalDate;

@Document(collection = "suivi_sante")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class SuiviSante {

    @Id
    private String id;

    @Indexed
    private Long patientId;

    private LocalDate date;
    private Double poids;
    private Integer tension;
    private Double glycemie;
    private String notes;
}
