package tn.esprit.emergency.Client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "medecin-service")
public interface MedecinClient {

    @GetMapping("/api/medecins/{id}")
    Object getMedecinById(@PathVariable("id") Long id);
}
