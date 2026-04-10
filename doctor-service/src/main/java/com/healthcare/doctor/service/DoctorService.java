package com.healthcare.doctor.service;

import com.healthcare.doctor.dto.DoctorDTO;
import com.healthcare.doctor.dto.DoctorSyncRequest;
import com.healthcare.doctor.entity.Doctor;
import com.healthcare.doctor.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;

    public List<DoctorDTO> getAllDoctors() {
        return doctorRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public DoctorDTO getDoctorById(Long id) {
        return toDTO(doctorRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Doctor not found: " + id)));
    }

    public DoctorDTO createDoctor(DoctorDTO dto) {
        Doctor d = Doctor.builder()
            .firstName(dto.getFirstName()).lastName(dto.getLastName())
            .email(dto.getEmail()).speciality(dto.getSpeciality()).phone(dto.getPhone())
            .patientCount(0).status(Doctor.DoctorStatus.ACTIVE).build();
        return toDTO(doctorRepository.save(d));
    }

    public DoctorDTO updateDoctor(Long id, DoctorDTO dto) {
        Doctor d = doctorRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Doctor not found: " + id));
        d.setFirstName(dto.getFirstName()); d.setLastName(dto.getLastName());
        d.setEmail(dto.getEmail()); d.setSpeciality(dto.getSpeciality()); d.setPhone(dto.getPhone());
        if (dto.getStatus() != null) d.setStatus(dto.getStatus());
        return toDTO(doctorRepository.save(d));
    }

    public void deleteDoctor(Long id) {
        if (!doctorRepository.existsById(id)) throw new RuntimeException("Doctor not found: " + id);
        doctorRepository.deleteById(id);
    }

    public void incrementPatientCount(Long doctorId) {
        Doctor d = doctorRepository.findById(doctorId)
            .orElseThrow(() -> new RuntimeException("Doctor not found: " + doctorId));
        d.setPatientCount(d.getPatientCount() + 1);
        doctorRepository.save(d);
    }

    // ✅ Sync depuis Keycloak
    public DoctorDTO syncFromKeycloak(DoctorSyncRequest req) {
        // Evite les doublons par keycloakId
        Optional<Doctor> existing = doctorRepository.findByKeycloakId(req.getKeycloakId());
        if (existing.isPresent()) return toDTO(existing.get());

        // Cherche par email si déjà créé manuellement → lie le keycloakId
        Optional<Doctor> byEmail = doctorRepository.findByEmail(req.getEmail());
        if (byEmail.isPresent()) {
            Doctor d = byEmail.get();
            d.setKeycloakId(req.getKeycloakId());
            return toDTO(doctorRepository.save(d));
        }

        // Crée un nouveau médecin minimal
        Doctor doctor = Doctor.builder()
            .keycloakId(req.getKeycloakId())
            .email(req.getEmail())
            .firstName(req.getFirstName())
            .lastName(req.getLastName())
            .speciality("À définir")
            .patientCount(0)
            .status(Doctor.DoctorStatus.ACTIVE)
            .build();
        return toDTO(doctorRepository.save(doctor));
    }

    // ✅ Trouver par keycloakId
    public DoctorDTO findByKeycloakId(String keycloakId) {
        return toDTO(doctorRepository.findByKeycloakId(keycloakId)
            .orElseThrow(() -> new RuntimeException("Doctor not found for keycloakId: " + keycloakId)));
    }

    private DoctorDTO toDTO(Doctor d) {
        return DoctorDTO.builder()
            .id(d.getId()).firstName(d.getFirstName()).lastName(d.getLastName())
            .email(d.getEmail()).speciality(d.getSpeciality()).phone(d.getPhone())
            .patientCount(d.getPatientCount()).status(d.getStatus()).build();
    }
}