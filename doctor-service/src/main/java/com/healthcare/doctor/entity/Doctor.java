package com.healthcare.doctor.entity;
import jakarta.persistence.*;
import lombok.*;
@Entity
@Table(name = "doctors")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Doctor {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String firstName;
    @Column(nullable = false) private String lastName;
    @Column(nullable = false, unique = true) private String email;
    @Column(nullable = false) private String speciality;
    private String phone;
    @Column(columnDefinition = "INT DEFAULT 0") private Integer patientCount = 0;
    @Column(nullable = false) @Enumerated(EnumType.STRING)
    private DoctorStatus status = DoctorStatus.ACTIVE;
    public enum DoctorStatus { ACTIVE, INACTIVE, ON_LEAVE }
    @Column(unique = true)
private String keycloakId;
}
