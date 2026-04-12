package com.healthcare.patient.dto;
import lombok.*;
@Data @NoArgsConstructor @AllArgsConstructor
public class DoctorDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String speciality;
    private String phone;
    private Integer patientCount;
}
