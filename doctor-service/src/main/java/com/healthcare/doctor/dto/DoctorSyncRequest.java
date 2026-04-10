package com.healthcare.doctor.dto;

import lombok.Data;

@Data
public class DoctorSyncRequest {
    private String keycloakId;
    private String email;
    private String firstName;
    private String lastName;
}
