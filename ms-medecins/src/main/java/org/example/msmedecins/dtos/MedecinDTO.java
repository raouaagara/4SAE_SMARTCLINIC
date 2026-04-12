package org.example.msmedecins.dtos;

public class MedecinDTO {

    private Long id;
    private String nom;
    private String prenom;
    private String matricule;
    private String specialite;
    private String email;
    private String telephone;
    private String licence;
    private String bio;
    private String adresse;
    private String codePostal;
    private String ville;
    private String pays;
    private Double tauxHoraire;
    private String statut;
    private Boolean accepteNotifications;
    private Boolean accepteSMS;
    private Integer patientAssignes;
    private Double tauxConsultationActuelle;
    private String dateCreation;
    private String dateModification;
    private Boolean actif;

    public MedecinDTO() {}

    public MedecinDTO(Long id, String nom, String prenom, String matricule, String specialite, String email,
                      String telephone, String licence, String bio, String adresse, String codePostal,
                      String ville, String pays, Double tauxHoraire, String statut, Boolean accepteNotifications,
                      Boolean accepteSMS, Integer patientAssignes, Double tauxConsultationActuelle,
                      String dateCreation, String dateModification, Boolean actif) {
        this.id = id;
        this.nom = nom;
        this.prenom = prenom;
        this.matricule = matricule;
        this.specialite = specialite;
        this.email = email;
        this.telephone = telephone;
        this.licence = licence;
        this.bio = bio;
        this.adresse = adresse;
        this.codePostal = codePostal;
        this.ville = ville;
        this.pays = pays;
        this.tauxHoraire = tauxHoraire;
        this.statut = statut;
        this.accepteNotifications = accepteNotifications;
        this.accepteSMS = accepteSMS;
        this.patientAssignes = patientAssignes;
        this.tauxConsultationActuelle = tauxConsultationActuelle;
        this.dateCreation = dateCreation;
        this.dateModification = dateModification;
        this.actif = actif;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }

    public String getMatricule() { return matricule; }
    public void setMatricule(String matricule) { this.matricule = matricule; }

    public String getSpecialite() { return specialite; }
    public void setSpecialite(String specialite) { this.specialite = specialite; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }

    public String getLicence() { return licence; }
    public void setLicence(String licence) { this.licence = licence; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }

    public String getCodePostal() { return codePostal; }
    public void setCodePostal(String codePostal) { this.codePostal = codePostal; }

    public String getVille() { return ville; }
    public void setVille(String ville) { this.ville = ville; }

    public String getPays() { return pays; }
    public void setPays(String pays) { this.pays = pays; }

    public Double getTauxHoraire() { return tauxHoraire; }
    public void setTauxHoraire(Double tauxHoraire) { this.tauxHoraire = tauxHoraire; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public Boolean getAccepteNotifications() { return accepteNotifications; }
    public void setAccepteNotifications(Boolean accepteNotifications) { this.accepteNotifications = accepteNotifications; }

    public Boolean getAccepteSMS() { return accepteSMS; }
    public void setAccepteSMS(Boolean accepteSMS) { this.accepteSMS = accepteSMS; }

    public Integer getPatientAssignes() { return patientAssignes; }
    public void setPatientAssignes(Integer patientAssignes) { this.patientAssignes = patientAssignes; }

    public Double getTauxConsultationActuelle() { return tauxConsultationActuelle; }
    public void setTauxConsultationActuelle(Double tauxConsultationActuelle) { this.tauxConsultationActuelle = tauxConsultationActuelle; }

    public String getDateCreation() { return dateCreation; }
    public void setDateCreation(String dateCreation) { this.dateCreation = dateCreation; }

    public String getDateModification() { return dateModification; }
    public void setDateModification(String dateModification) { this.dateModification = dateModification; }

    public Boolean getActif() { return actif; }
    public void setActif(Boolean actif) { this.actif = actif; }
}
