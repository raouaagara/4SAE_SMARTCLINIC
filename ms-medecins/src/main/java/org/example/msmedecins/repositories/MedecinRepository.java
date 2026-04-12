package org.example.msmedecins.repositories;

import org.example.msmedecins.entities.Medecin;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MedecinRepository extends JpaRepository<Medecin, Long> {

    Optional<Medecin> findByEmail(String email);

    Optional<Medecin> findByMatricule(String matricule);

    Optional<Medecin> findByTelephone(String telephone);

    Page<Medecin> findByActif(Boolean actif, Pageable pageable);

    Page<Medecin> findBySpecialite(String specialite, Pageable pageable);

    List<Medecin> findByStatut(Medecin.StatutMedecin statut);

    @Query("SELECT m FROM Medecin m WHERE m.specialite = :specialite AND m.actif = true")
    List<Medecin> findMedecinsActifsBySpecialite(@Param("specialite") String specialite);

    @Query("SELECT m FROM Medecin m WHERE m.actif = true ORDER BY m.patientAssignes DESC")
    List<Medecin> findMedecinsActifsOrderByCharge();

    @Query("SELECT COUNT(m) FROM Medecin m WHERE m.actif = true")
    Long countMedecinsActifs();

    @Query("SELECT COUNT(m) FROM Medecin m")
    Long countTotalMedecins();

    @Query("SELECT m FROM Medecin m WHERE LOWER(CONCAT(m.nom, ' ', m.prenom)) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Medecin> searchMedecins(@Param("search") String search, Pageable pageable);
}
