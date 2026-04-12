package org.example.msmedecins.exceptions;

public class MedecinAlreadyExistsException extends RuntimeException {
    public MedecinAlreadyExistsException(String message) {
        super(message);
    }

    public MedecinAlreadyExistsException(String message, Throwable cause) {
        super(message, cause);
    }
}
