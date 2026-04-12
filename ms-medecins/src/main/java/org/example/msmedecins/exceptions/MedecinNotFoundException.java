package org.example.msmedecins.exceptions;

public class MedecinNotFoundException extends RuntimeException {
    public MedecinNotFoundException(String message) {
        super(message);
    }

    public MedecinNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
}
