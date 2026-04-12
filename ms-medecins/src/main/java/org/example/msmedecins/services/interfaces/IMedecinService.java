package org.example.msmedecins.services.interfaces;

import org.example.msmedecins.dtos.MedecinDTO;
import org.example.msmedecins.dtos.ChargeDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface IMedecinService {

    // CRUD Operations
    MedecinDTO createMedecin(MedecinDTO medecinDTO);
    MedecinDTO updateMedecin(Long id, MedecinDTO medecinDTO);
    MedecinDTO getMedecinById(Long id);
    Page<MedecinDTO> getAllMedecins(Pageable pageable);
    void deleteMedecin(Long id);

    // Search & Filter
    MedecinDTO getMedecinByEmail(String email);
    MedecinDTO getMedecinByMatricule(String matricule);
    Page<MedecinDTO> searchMedecins(String search, Pageable pageable);
    Page<MedecinDTO> getMedecinsBySpecialite(String specialite, Pageable pageable);

    // Business Logic
    List<MedecinDTO> getMedecinsActifs();
    List<MedecinDTO> getMedecinsActifsBySpecialite(String specialite);
    List<MedecinDTO> getMedecinsOrderByCharge();
    Long countMedecinsActifs();
    Long countTotalMedecins();

    // Export
    byte[] exportMedecinsToExcel();
    byte[] exportMedecinsToCSV();

    // Notifications
    void sendReminderNotification(Long medecinId);

    // Statut update
    MedecinDTO updateStatut(Long id, String statut);

    // Charge Calculation
    ChargeDTO calculerChargeMedecin(Long medecinId);
    List<ChargeDTO> calculerChargesTousMedecins();
}
