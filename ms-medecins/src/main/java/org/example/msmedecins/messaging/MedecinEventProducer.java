package org.example.msmedecins.messaging;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class MedecinEventProducer {

    private static final Logger log = LoggerFactory.getLogger(MedecinEventProducer.class);

    public void publishMedecinCreatedEvent(Object medecin) {
        log.debug("Local event (no broker): MEDECIN_CREATED");
    }

    public void publishMedecinUpdatedEvent(Object medecin) {
        log.debug("Local event (no broker): MEDECIN_UPDATED");
    }

    public void publishMedecinDeletedEvent(Long medecinId) {
        if (medecinId != null) {
            log.debug("Local event (no broker): MEDECIN_DELETED id={}", medecinId);
        }
    }
}
