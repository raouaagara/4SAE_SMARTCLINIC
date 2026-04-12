package com.healthcare.patient.repository;
import com.healthcare.patient.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.*;
@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByCin(String cin);
    List<Patient> findByDoctorId(Long doctorId);
    List<Patient> findByStatus(Patient.PatientStatus status);
}
