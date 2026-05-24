package com.example.demo;

import com.example.demo.entity.Livreur;
import com.example.demo.entity.Utilisateur;
import com.example.demo.repository.LivreurRepository;
import com.example.demo.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TestController {

    private final UtilisateurRepository utilisateurRepository;
    private final LivreurRepository livreurRepository;

    @GetMapping("/hello")
    public String hello() {
        return "Backend OK 🚀";
    }

    @GetMapping("/check-db")
    public Map<String, Object> checkDb() {
        Map<String, Object> map = new HashMap<>();
        List<Utilisateur> users = utilisateurRepository.findAll();
        List<Livreur> livreurs = livreurRepository.findAll();
        
        map.put("totalUtilisateurs", users.size());
        map.put("utilisateurs", users);
        map.put("totalLivreurs", livreurs.size());
        map.put("livreurs", livreurs);
        return map;
    }
}