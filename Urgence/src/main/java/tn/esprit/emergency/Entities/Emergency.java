package tn.esprit.emergency.Entities;

import jakarta.persistence.*;
import lombok.*;

import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
public class Emergency implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String description;

    @Enumerated(EnumType.STRING)
    private EmergencyStatus statut;

    @Enumerated(EnumType.STRING)
    private Priorite priorite;

    private Long patientId;
    private Long medecinId;

    private boolean archived = false;

    @Column(name = "is_delayed")
    private boolean isDelayed = false;

    private LocalDateTime dateCreation;
    private LocalDateTime dateMiseAJour;
}
