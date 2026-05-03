package com.example.demo.repository;

import com.example.demo.entity.Association1;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssociationRepository extends JpaRepository<Association1, Long> {

    Optional<Association1> findByEmail(String email);

    Optional<Association1> findByNumeroAgrement(String numeroAgrement);

    List<Association1> findByZoneGeographiqueContainingIgnoreCase(String zone);

    boolean existsByNumeroAgrement(String numeroAgrement);
}

