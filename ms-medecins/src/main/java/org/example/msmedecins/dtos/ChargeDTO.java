package org.example.msmedecins.dtos;

import java.time.LocalDateTime;

public class ChargeDTO {

    private Long medecinId;
    private String nom;
    private String prenom;
    private String specialite;
    private int urgencesEnCours;
    private int urgencesCritiques;
    private int totalUrgences;
    private String niveauCharge;
    private int scoreCharge;
    private String recommendation;
    private LocalDateTime calculatedAt;

    // Constructors
    public ChargeDTO() {
    }

    public ChargeDTO(Long medecinId, String nom, String prenom, String specialite,
                     int urgencesEnCours, int urgencesCritiques, int totalUrgences,
                     String niveauCharge, int scoreCharge, String recommendation,
                     LocalDateTime calculatedAt) {
        this.medecinId = medecinId;
        this.nom = nom;
        this.prenom = prenom;
        this.specialite = specialite;
        this.urgencesEnCours = urgencesEnCours;
        this.urgencesCritiques = urgencesCritiques;
        this.totalUrgences = totalUrgences;
        this.niveauCharge = niveauCharge;
        this.scoreCharge = scoreCharge;
        this.recommendation = recommendation;
        this.calculatedAt = calculatedAt;
    }

    // Getters and Setters
    public Long getMedecinId() {
        return medecinId;
    }

    public void setMedecinId(Long medecinId) {
        this.medecinId = medecinId;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    public String getSpecialite() {
        return specialite;
    }

    public void setSpecialite(String specialite) {
        this.specialite = specialite;
    }

    public int getUrgencesEnCours() {
        return urgencesEnCours;
    }

    public void setUrgencesEnCours(int urgencesEnCours) {
        this.urgencesEnCours = urgencesEnCours;
    }

    public int getUrgencesCritiques() {
        return urgencesCritiques;
    }

    public void setUrgencesCritiques(int urgencesCritiques) {
        this.urgencesCritiques = urgencesCritiques;
    }

    public int getTotalUrgences() {
        return totalUrgences;
    }

    public void setTotalUrgences(int totalUrgences) {
        this.totalUrgences = totalUrgences;
    }

    public String getNiveauCharge() {
        return niveauCharge;
    }

    public void setNiveauCharge(String niveauCharge) {
        this.niveauCharge = niveauCharge;
    }

    public int getScoreCharge() {
        return scoreCharge;
    }

    public void setScoreCharge(int scoreCharge) {
        this.scoreCharge = scoreCharge;
    }

    public String getRecommendation() {
        return recommendation;
    }

    public void setRecommendation(String recommendation) {
        this.recommendation = recommendation;
    }

    public LocalDateTime getCalculatedAt() {
        return calculatedAt;
    }

    public void setCalculatedAt(LocalDateTime calculatedAt) {
        this.calculatedAt = calculatedAt;
    }

    @Override
    public String toString() {
        return "ChargeDTO{" +
                "medecinId=" + medecinId +
                ", nom='" + nom + '\'' +
                ", prenom='" + prenom + '\'' +
                ", specialite='" + specialite + '\'' +
                ", urgencesEnCours=" + urgencesEnCours +
                ", urgencesCritiques=" + urgencesCritiques +
                ", totalUrgences=" + totalUrgences +
                ", niveauCharge='" + niveauCharge + '\'' +
                ", scoreCharge=" + scoreCharge +
                ", recommendation='" + recommendation + '\'' +
                ", calculatedAt=" + calculatedAt +
                '}';
    }
}
