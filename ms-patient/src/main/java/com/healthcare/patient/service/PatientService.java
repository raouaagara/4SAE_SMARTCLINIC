package com.healthcare.patient.service;

import com.healthcare.patient.dto.*;
import com.healthcare.patient.entity.Patient;
import com.healthcare.patient.feign.DoctorFeignClient;
import com.healthcare.patient.messaging.PatientEventProducer;
import com.healthcare.patient.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PatientService {

    private final PatientRepository patientRepository;
    private final DoctorFeignClient doctorFeignClient;
    private final PatientEventProducer patientEventProducer;

    public List<PatientDTO> getAllPatients() {
        return patientRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public PatientDTO getPatientById(Long id) {
        return toDTO(patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found: " + id)));
    }

    public PatientWithDoctorDTO getPatientWithDoctor(Long patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found: " + patientId));
        DoctorDTO doctorDTO = null;
        if (patient.getDoctorId() != null) {
            try {
                doctorDTO = doctorFeignClient.getDoctorById(patient.getDoctorId());
                log.info("[Feign] Doctor info fetched for doctorId: {}", patient.getDoctorId());
            } catch (Exception e) {
                log.warn("[Feign] Could not fetch doctor info: {}", e.getMessage());
            }
        }
        return PatientWithDoctorDTO.builder()
                .patient(toDTO(patient))
                .assignedDoctor(doctorDTO)
                .build();
    }

    public PatientDTO createPatient(PatientDTO dto) {
        Patient patient = Patient.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .cin(dto.getCin())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .birthDate(dto.getBirthDate())
                .address(dto.getAddress())
                .doctorId(dto.getDoctorId())
                .status(Patient.PatientStatus.ACTIVE)
                .bloodType(dto.getBloodType())
                .allergies(dto.getAllergies() != null ? dto.getAllergies() : "")
                .antecedents(dto.getAntecedents() != null ? dto.getAntecedents() : "")
                .build();
        Patient saved = patientRepository.save(patient);
        if (saved.getDoctorId() != null) {
            patientEventProducer.publishPatientCreated(saved);
        }
        return toDTO(saved);
    }

    public PatientDTO updatePatient(Long id, PatientDTO dto) {
        Patient p = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found: " + id));
        p.setFirstName(dto.getFirstName());
        p.setLastName(dto.getLastName());
        p.setCin(dto.getCin());
        p.setEmail(dto.getEmail());
        p.setPhone(dto.getPhone());
        p.setBirthDate(dto.getBirthDate());
        p.setAddress(dto.getAddress());
        p.setDoctorId(dto.getDoctorId());
        if (dto.getStatus() != null)    p.setStatus(dto.getStatus());
        if (dto.getBloodType() != null) p.setBloodType(dto.getBloodType());
        if (dto.getAllergies() != null)  p.setAllergies(dto.getAllergies());
        if (dto.getAntecedents() != null) p.setAntecedents(dto.getAntecedents());
        return toDTO(patientRepository.save(p));
    }

    public void deletePatient(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found: " + id));
        patientRepository.delete(patient);
        log.info("Patient deleted with id: {}", id);
    }

    private PatientDTO toDTO(Patient p) {
        return PatientDTO.builder()
                .id(p.getId())
                .firstName(p.getFirstName())
                .lastName(p.getLastName())
                .cin(p.getCin())
                .email(p.getEmail())
                .phone(p.getPhone())
                .birthDate(p.getBirthDate())
                .address(p.getAddress())
                .doctorId(p.getDoctorId())
                .status(p.getStatus())
                .bloodType(p.getBloodType())
                .allergies(p.getAllergies())
                .antecedents(p.getAntecedents())
                .build();
    }
}