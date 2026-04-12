package com.healthcare.patient.feign;
import com.healthcare.patient.dto.DoctorDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
/**
 * ════════════════════════════════════════════════════════
 *  COMMUNICATION SYNCHRONE via OpenFeign
 *  Scénario : GET /patients/{id}/doctor
 *  → Patient Service appelle Doctor Service pour récupérer
 *    les infos du médecin assigné au patient.
 * ════════════════════════════════════════════════════════
 */
@FeignClient(name = "doctor-service", path = "/doctors")
public interface DoctorFeignClient {
    @GetMapping("/{id}")
    DoctorDTO getDoctorById(@PathVariable("id") Long id);
}
