package com.example.demo.repository;
import com.example.demo.entity.Administrateur1;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface AdministrateurRepository1 extends JpaRepository<Administrateur1, Long> {
    Optional<Administrateur1> findByEmail(String email);

    List<Administrateur1> findByNiveauAcces(String niveauAcces);
}

