package com.example.demo;

import com.example.demo.entity.Administrateur1;
import com.example.demo.enums.RoleUtilisateur;
import com.example.demo.repository.UtilisateurRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class DemoApplication {

	public static void main(String[] args) {
		SpringApplication.run(DemoApplication.class, args);
	}

	@Bean
	public CommandLineRunner initDatabase(UtilisateurRepository repository) {
		return args -> {
			if (!repository.existsByEmail("admin@test.com")) {
				Administrateur1 admin = new Administrateur1();
				admin.setNom("Admin");
				admin.setPrenom("System");
				admin.setEmail("admin@test.com");
				admin.setMotDePasse("admin");
				admin.setTelephone("0600000000");
				admin.setRole(RoleUtilisateur.ADMINISTRATEUR);
				admin.setEstValide(true);
				admin.setNiveauAcces("SUPER_ADMIN");
				repository.save(admin);
				System.out.println("--------------------------------------------------");
				System.out.println("Compte administrateur par défaut créé :");
				System.out.println("Email : admin@test.com");
				System.out.println("Mot de passe : admin");
				System.out.println("--------------------------------------------------");
			}
		};
	}
}
