package org.example.msmedecins.messaging;

import java.io.Serializable;
import java.time.LocalDateTime;

public class MedecinStatutEvent implements Serializable {
    private Long medecinId;
    private String nom;
    private String prenom;
    private String statut;
    private LocalDateTime timestamp;

    public MedecinStatutEvent() {
    }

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

    public String getStatut() {
        return statut;
    }

    public void setStatut(String statut) {
        this.statut = statut;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}
