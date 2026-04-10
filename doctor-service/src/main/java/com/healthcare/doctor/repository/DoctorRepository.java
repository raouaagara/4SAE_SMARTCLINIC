package com.healthcare.doctor.repository;
import com.healthcare.doctor.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.*;
@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByEmail(String email);
    List<Doctor> findBySpeciality(String speciality);
    List<Doctor> findByStatus(Doctor.DoctorStatus status);
    Optional<Doctor> findByKeycloakId(String keycloakId);
    
}
