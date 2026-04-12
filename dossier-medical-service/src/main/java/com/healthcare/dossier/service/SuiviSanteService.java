package com.healthcare.dossier.service;

import com.healthcare.dossier.dto.SuiviSanteDTO;
import com.healthcare.dossier.entity.SuiviSante;
import com.healthcare.dossier.repository.SuiviSanteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SuiviSanteService {

    private final SuiviSanteRepository repo;

    public List<SuiviSanteDTO> getByPatient(Long patientId) {
        return repo.findByPatientIdOrderByDateDesc(patientId)
                   .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public SuiviSanteDTO create(SuiviSanteDTO dto) {
        SuiviSante s = SuiviSante.builder()
            .patientId(dto.getPatientId()).date(dto.getDate())
            .poids(dto.getPoids()).tension(dto.getTension())
            .glycemie(dto.getGlycemie()).notes(dto.getNotes())
            .build();
        return toDTO(repo.save(s));
    }

    public SuiviSanteDTO update(String id, SuiviSanteDTO dto) {
        SuiviSante s = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("SuiviSante not found: " + id));
        s.setDate(dto.getDate()); s.setPoids(dto.getPoids());
        s.setTension(dto.getTension()); s.setGlycemie(dto.getGlycemie());
        s.setNotes(dto.getNotes());
        return toDTO(repo.save(s));
    }

    public void delete(String id) { repo.deleteById(id); }

    private SuiviSanteDTO toDTO(SuiviSante s) {
        return SuiviSanteDTO.builder()
            .id(s.getId()).patientId(s.getPatientId()).date(s.getDate())
            .poids(s.getPoids()).tension(s.getTension())
            .glycemie(s.getGlycemie()).notes(s.getNotes()).build();
    }
}
