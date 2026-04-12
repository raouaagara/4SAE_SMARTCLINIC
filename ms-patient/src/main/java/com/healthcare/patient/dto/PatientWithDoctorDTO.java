package com.healthcare.patient.dto;
import lombok.*;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PatientWithDoctorDTO {
    private PatientDTO patient;
    private DoctorDTO assignedDoctor;
}
