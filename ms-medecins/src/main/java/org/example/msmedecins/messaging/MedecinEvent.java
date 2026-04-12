package org.example.msmedecins.messaging;

import java.io.Serializable;

public class MedecinEvent implements Serializable {
    private Long medecinId;
    private String nom;
    private String prenom;
    private String email;
    private String eventType;

    public MedecinEvent() {}

    public MedecinEvent(Long medecinId, String nom, String prenom, String email, String eventType) {
        this.medecinId = medecinId;
        this.nom = nom;
        this.prenom = prenom;
        this.email = email;
        this.eventType = eventType;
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }
}
