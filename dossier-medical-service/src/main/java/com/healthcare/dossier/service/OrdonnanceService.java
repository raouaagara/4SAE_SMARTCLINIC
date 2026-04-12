package com.healthcare.dossier.service;

import com.healthcare.dossier.dto.OrdonnanceDTO;
import com.healthcare.dossier.entity.Ordonnance;
import com.healthcare.dossier.messaging.OrdonnanceEventProducer;
import com.healthcare.dossier.repository.OrdonnanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrdonnanceService {

    private final OrdonnanceRepository repo;
    private final OrdonnanceEventProducer eventProducer;

    public List<OrdonnanceDTO> getByPatient(Long patientId) {
        return repo.findByPatientIdOrderByDatePrescriptionDesc(patientId)
                   .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public OrdonnanceDTO create(OrdonnanceDTO dto) {
        Ordonnance o = Ordonnance.builder()
            .patientId(dto.getPatientId()).doctorId(dto.getDoctorId())
            .medecinNom(dto.getMedecinNom()).medicament(dto.getMedicament())
            .posologie(dto.getPosologie()).duree(dto.getDuree())
            .datePrescription(dto.getDatePrescription()).dateExpiration(dto.getDateExpiration())
            .renouvellable(dto.getRenouvellable()).statut(Ordonnance.OrdonnanceStatus.ACTIVE).build();
        Ordonnance saved = repo.save(o);
        eventProducer.publishOrdonnanceCreated(saved);
        return toDTO(saved);
    }

    public OrdonnanceDTO update(String id, OrdonnanceDTO dto) {
        Ordonnance o = repo.findById(id).orElseThrow(() -> new RuntimeException("Ordonnance not found: " + id));
        o.setMedicament(dto.getMedicament()); o.setPosologie(dto.getPosologie());
        o.setDuree(dto.getDuree()); o.setDateExpiration(dto.getDateExpiration());
        o.setRenouvellable(dto.getRenouvellable());
        if (dto.getStatut() != null) o.setStatut(dto.getStatut());
        return toDTO(repo.save(o));
    }

    public void delete(String id) { repo.deleteById(id); }

    private OrdonnanceDTO toDTO(Ordonnance o) {
        return OrdonnanceDTO.builder()
            .id(o.getId()).patientId(o.getPatientId()).doctorId(o.getDoctorId())
            .medecinNom(o.getMedecinNom()).medicament(o.getMedicament())
            .posologie(o.getPosologie()).duree(o.getDuree())
            .datePrescription(o.getDatePrescription()).dateExpiration(o.getDateExpiration())
            .renouvellable(o.getRenouvellable()).statut(o.getStatut()).build();
    }
}
