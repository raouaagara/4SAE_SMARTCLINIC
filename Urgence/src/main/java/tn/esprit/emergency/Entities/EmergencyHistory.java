package tn.esprit.emergency.Entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmergencyHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long emergencyId;

    @Enumerated(EnumType.STRING)
    private ActionType action;

    private String user;

    private LocalDateTime timestamp;

    public enum ActionType {
        CREATE, UPDATE, ASSIGN, STATUS_CHANGE
    }
}
