package com.healthcare.dossier.dto;

import lombok.*;
import java.time.LocalDate;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class SuiviSanteDTO {
    private String id;
    private Long patientId;
    private LocalDate date;
    private Double poids;
    private Integer tension;
    private Double glycemie;
    private String notes;
}
