package org.example.msmedecins.services.implementing;

import org.example.msmedecins.dtos.MedecinDTO;
import org.example.msmedecins.dtos.ChargeDTO;
import org.example.msmedecins.entities.Medecin;
import org.example.msmedecins.exceptions.MedecinAlreadyExistsException;
import org.example.msmedecins.exceptions.MedecinNotFoundException;
import org.example.msmedecins.repositories.MedecinRepository;
import org.example.msmedecins.services.interfaces.IMedecinService;
import org.example.msmedecins.notification.EmailService;
import org.example.msmedecins.notification.SmsService;
import org.example.msmedecins.messaging.MedecinEventProducer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;
import java.time.LocalDateTime;

@Service
@Transactional
public class MedecinServiceImpl implements IMedecinService {

    private static final Logger log = LoggerFactory.getLogger(MedecinServiceImpl.class);

    @Autowired
    private MedecinRepository medecinRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private SmsService smsService;

    @Autowired
    private MedecinEventProducer medecinEventProducer;

    @Override
    public MedecinDTO createMedecin(MedecinDTO medecinDTO) {
        // Check if medecin already exists
        if (medecinRepository.findByEmail(medecinDTO.getEmail()).isPresent()) {
            throw new MedecinAlreadyExistsException("Un médecin avec cet email existe déjà: " + medecinDTO.getEmail());
        }

        if (medecinRepository.findByMatricule(medecinDTO.getMatricule()).isPresent()) {
            throw new MedecinAlreadyExistsException("Un médecin avec ce matricule existe déjà: " + medecinDTO.getMatricule());
        }

        Medecin medecin = new Medecin();
        mapDtoToEntity(medecinDTO, medecin);
        medecin.setActif(true);
        medecin.setStatut(Medecin.StatutMedecin.ACTIF);
        medecin.setPatientAssignes(0);
        medecin.setTauxConsultationActuelle(0.0);
        medecin.setAccepteNotifications(true);
        medecin.setAccepteSMS(false);

        Medecin savedMedecin = medecinRepository.save(medecin);

        // Publish event
        medecinEventProducer.publishMedecinCreatedEvent(savedMedecin);

        return mapEntityToDto(savedMedecin);
    }

    @Override
    public MedecinDTO updateMedecin(Long id, MedecinDTO medecinDTO) {
        Medecin medecin = medecinRepository.findById(id)
                .orElseThrow(() -> new MedecinNotFoundException("Médecin non trouvé avec l'ID: " + id));

        mapDtoToEntity(medecinDTO, medecin);
        Medecin updatedMedecin = medecinRepository.save(medecin);

        medecinEventProducer.publishMedecinUpdatedEvent(updatedMedecin);

        return mapEntityToDto(updatedMedecin);
    }

    @Override
    public MedecinDTO getMedecinById(Long id) {
        Medecin medecin = medecinRepository.findById(id)
                .orElseThrow(() -> new MedecinNotFoundException("Médecin non trouvé avec l'ID: " + id));
        return mapEntityToDto(medecin);
    }

    @Override
    public Page<MedecinDTO> getAllMedecins(Pageable pageable) {
        return medecinRepository.findAll(pageable).map(this::mapEntityToDto);
    }

    @Override
    public void deleteMedecin(Long id) {
        Medecin medecin = medecinRepository.findById(id)
                .orElseThrow(() -> new MedecinNotFoundException("Médecin non trouvé avec l'ID: " + id));

        medecinRepository.delete(medecin);
        medecinEventProducer.publishMedecinDeletedEvent(id);
    }

    @Override
    public MedecinDTO getMedecinByEmail(String email) {
        Medecin medecin = medecinRepository.findByEmail(email)
                .orElseThrow(() -> new MedecinNotFoundException("Médecin non trouvé avec l'email: " + email));
        return mapEntityToDto(medecin);
    }

    @Override
    public MedecinDTO getMedecinByMatricule(String matricule) {
        Medecin medecin = medecinRepository.findByMatricule(matricule)
                .orElseThrow(() -> new MedecinNotFoundException("Médecin non trouvé avec le matricule: " + matricule));
        return mapEntityToDto(medecin);
    }

    @Override
    public Page<MedecinDTO> searchMedecins(String search, Pageable pageable) {
        return medecinRepository.searchMedecins(search, pageable).map(this::mapEntityToDto);
    }

    @Override
    public Page<MedecinDTO> getMedecinsBySpecialite(String specialite, Pageable pageable) {
        return medecinRepository.findBySpecialite(specialite, pageable).map(this::mapEntityToDto);
    }

    @Override
    public List<MedecinDTO> getMedecinsActifs() {
        return medecinRepository.findByActif(true, Pageable.unpaged())
                .stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MedecinDTO> getMedecinsActifsBySpecialite(String specialite) {
        return medecinRepository.findMedecinsActifsBySpecialite(specialite)
                .stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MedecinDTO> getMedecinsOrderByCharge() {
        return medecinRepository.findMedecinsActifsOrderByCharge()
                .stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    @Override
    public Long countMedecinsActifs() {
        return medecinRepository.countMedecinsActifs();
    }

    @Override
    public Long countTotalMedecins() {
        return medecinRepository.countTotalMedecins();
    }

    @Override
    public byte[] exportMedecinsToExcel() {
        // Implementation with Apache POI
        return new byte[0];
    }

    @Override
    public byte[] exportMedecinsToCSV() {
        return new byte[0];
    }

    @Override
    @Async
    public void sendReminderNotification(Long medecinId) {
        Medecin medecin = medecinRepository.findById(medecinId)
                .orElseThrow(() -> new MedecinNotFoundException("Médecin non trouvé avec l'ID: " + medecinId));

        if (Boolean.TRUE.equals(medecin.getAccepteNotifications())) {
            emailService.sendReminderNotification(medecin.getEmail(), medecin.getNom());
        }
    }

    @Override
    public MedecinDTO updateStatut(Long id, String statut) {
        Medecin medecin = medecinRepository.findById(id)
                .orElseThrow(() -> new MedecinNotFoundException("Médecin non trouvé avec l'ID: " + id));

        Medecin.StatutMedecin statutEnum;
        try {
            statutEnum = Medecin.StatutMedecin.valueOf(statut.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Statut invalide: " + statut + ". Valeurs autorisées: ACTIF, INACTIF, EN_CONGE, SUSPENDU");
        }

        medecin.setStatut(statutEnum);
        medecin.setActif(statutEnum == Medecin.StatutMedecin.ACTIF);
        Medecin updated = medecinRepository.save(medecin);

        log.info("Medecin statut updated locally: medecinId={}, statut={}", updated.getId(), updated.getStatut());

        return mapEntityToDto(updated);
    }

    @Override
    public ChargeDTO calculerChargeMedecin(Long medecinId) {
        Medecin medecin = medecinRepository.findById(medecinId)
                .orElseThrow(() -> new MedecinNotFoundException("Médecin non trouvé avec l'ID: " + medecinId));

        // Extract charge data from medecin
        int urgencesEnCours = (int) (medecin.getTauxConsultationActuelle() != null ? medecin.getTauxConsultationActuelle() : 0);
        int totalUrgences = medecin.getPatientAssignes() != null ? medecin.getPatientAssignes() : 0;
        int urgencesCritiques = totalUrgences > 3 ? 1 : 0;

        // Calculate score
        int scoreCharge = (urgencesCritiques * 40) + (urgencesEnCours * 30) + (totalUrgences * 10);

        // Determine charge level
        String niveauCharge;
        if (scoreCharge <= 30) {
            niveauCharge = "DISPONIBLE";
        } else if (scoreCharge <= 60) {
            niveauCharge = "NORMAL";
        } else {
            niveauCharge = "SURCHARGE";
        }

        // Set recommendation
        String recommendation;
        switch (niveauCharge) {
            case "DISPONIBLE":
                recommendation = "Ce médecin est disponible, vous pouvez lui assigner de nouvelles urgences";
                break;
            case "NORMAL":
                recommendation = "Ce médecin a une charge normale";
                break;
            case "SURCHARGE":
                recommendation = "Ce médecin est surchargé, éviter de lui assigner de nouvelles urgences";
                break;
            default:
                recommendation = "Statut inconnu";
        }

        // Create ChargeDTO
        ChargeDTO chargeDTO = new ChargeDTO(
                medecin.getId(),
                medecin.getNom(),
                medecin.getPrenom(),
                medecin.getSpecialite(),
                urgencesEnCours,
                urgencesCritiques,
                totalUrgences,
                niveauCharge,
                scoreCharge,
                recommendation,
                LocalDateTime.now()
        );

        log.info("Charge calculée pour médecin id={}, score={}, niveau={}", medecinId, scoreCharge, niveauCharge);

        return chargeDTO;
    }

    @Override
    public List<ChargeDTO> calculerChargesTousMedecins() {
        List<Medecin> allMedecins = medecinRepository.findAll();
        return allMedecins.stream()
                .map(medecin -> {
                    int urgencesEnCours = (int) (medecin.getTauxConsultationActuelle() != null ? medecin.getTauxConsultationActuelle() : 0);
                    int totalUrgences = medecin.getPatientAssignes() != null ? medecin.getPatientAssignes() : 0;
                    int urgencesCritiques = totalUrgences > 3 ? 1 : 0;

                    int scoreCharge = (urgencesCritiques * 40) + (urgencesEnCours * 30) + (totalUrgences * 10);

                    String niveauCharge;
                    if (scoreCharge <= 30) {
                        niveauCharge = "DISPONIBLE";
                    } else if (scoreCharge <= 60) {
                        niveauCharge = "NORMAL";
                    } else {
                        niveauCharge = "SURCHARGE";
                    }

                    String recommendation;
                    switch (niveauCharge) {
                        case "DISPONIBLE":
                            recommendation = "Ce médecin est disponible, vous pouvez lui assigner de nouvelles urgences";
                            break;
                        case "NORMAL":
                            recommendation = "Ce médecin a une charge normale";
                            break;
                        case "SURCHARGE":
                            recommendation = "Ce médecin est surchargé, éviter de lui assigner de nouvelles urgences";
                            break;
                        default:
                            recommendation = "Statut inconnu";
                    }

                    return new ChargeDTO(
                            medecin.getId(),
                            medecin.getNom(),
                            medecin.getPrenom(),
                            medecin.getSpecialite(),
                            urgencesEnCours,
                            urgencesCritiques,
                            totalUrgences,
                            niveauCharge,
                            scoreCharge,
                            recommendation,
                            LocalDateTime.now()
                    );
                })
                .collect(Collectors.toList());
    }

    private void mapDtoToEntity(MedecinDTO dto, Medecin entity) {
        entity.setNom(dto.getNom());
        entity.setPrenom(dto.getPrenom());
        entity.setMatricule(dto.getMatricule());
        entity.setSpecialite(dto.getSpecialite());
        entity.setEmail(dto.getEmail());
        entity.setTelephone(dto.getTelephone());
        entity.setLicence(dto.getLicence());
        entity.setBio(dto.getBio());
        entity.setAdresse(dto.getAdresse());
        entity.setCodePostal(dto.getCodePostal());
        entity.setVille(dto.getVille());
        entity.setPays(dto.getPays());
        entity.setTauxHoraire(dto.getTauxHoraire());
    }

    private MedecinDTO mapEntityToDto(Medecin entity) {
        MedecinDTO dto = new MedecinDTO();
        dto.setId(entity.getId());
        dto.setNom(entity.getNom());
        dto.setPrenom(entity.getPrenom());
        dto.setMatricule(entity.getMatricule());
        dto.setSpecialite(entity.getSpecialite());
        dto.setEmail(entity.getEmail());
        dto.setTelephone(entity.getTelephone());
        dto.setLicence(entity.getLicence());
        dto.setBio(entity.getBio());
        dto.setAdresse(entity.getAdresse());
        dto.setCodePostal(entity.getCodePostal());
        dto.setVille(entity.getVille());
        dto.setPays(entity.getPays());
        dto.setTauxHoraire(entity.getTauxHoraire());
        dto.setStatut(entity.getStatut() != null ? entity.getStatut().toString() : null);
        dto.setAccepteNotifications(entity.getAccepteNotifications());
        dto.setAccepteSMS(entity.getAccepteSMS());
        dto.setPatientAssignes(entity.getPatientAssignes());
        dto.setTauxConsultationActuelle(entity.getTauxConsultationActuelle());
        dto.setDateCreation(entity.getDateCreation() != null ? entity.getDateCreation().toString() : null);
        dto.setDateModification(entity.getDateModification() != null ? entity.getDateModification().toString() : null);
        dto.setActif(entity.getActif());
        return dto;
    }
}
