package com.healthcare.doctor.dto;
import com.healthcare.doctor.entity.Doctor.DoctorStatus;
import lombok.*;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DoctorDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String speciality;
    private String phone;
    private Integer patientCount;
    private DoctorStatus status;
}
