package org.example.msmedecins.entities;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Table(name = "medecins")
public class Medecin implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(nullable = false, length = 100)
    private String prenom;

    @Column(nullable = false, unique = true, length = 50)
    private String matricule;

    @Column(nullable = false, length = 100)
    private String specialite;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false, length = 20)
    private String telephone;

    @Column(length = 20)
    private String licence;

    @Column(length = 500)
    private String bio;

    @Column(length = 255)
    private String adresse;

    @Column(length = 20)
    private String codePostal;

    @Column(length = 100)
    private String ville;

    @Column(length = 100)
    private String pays;

    private Double tauxHoraire;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutMedecin statut;

    private Boolean accepteNotifications;

    private Boolean accepteSMS;

    private Integer patientAssignes;

    private Double tauxConsultationActuelle;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime dateCreation;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime dateModification;

    @Column(nullable = false)
    private Boolean actif;

    public enum StatutMedecin {
        ACTIF, INACTIF, EN_CONGE, SUSPENDU
    }

    // Getters and Setters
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

    public StatutMedecin getStatut() { return statut; }
    public void setStatut(StatutMedecin statut) { this.statut = statut; }

    public Boolean getAccepteNotifications() { return accepteNotifications; }
    public void setAccepteNotifications(Boolean accepteNotifications) { this.accepteNotifications = accepteNotifications; }

    public Boolean getAccepteSMS() { return accepteSMS; }
    public void setAccepteSMS(Boolean accepteSMS) { this.accepteSMS = accepteSMS; }

    public Integer getPatientAssignes() { return patientAssignes; }
    public void setPatientAssignes(Integer patientAssignes) { this.patientAssignes = patientAssignes; }

    public Double getTauxConsultationActuelle() { return tauxConsultationActuelle; }
    public void setTauxConsultationActuelle(Double tauxConsultationActuelle) { this.tauxConsultationActuelle = tauxConsultationActuelle; }

    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }

    public LocalDateTime getDateModification() { return dateModification; }
    public void setDateModification(LocalDateTime dateModification) { this.dateModification = dateModification; }

    public Boolean getActif() { return actif; }
    public void setActif(Boolean actif) { this.actif = actif; }
}
