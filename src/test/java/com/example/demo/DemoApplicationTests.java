package com.example.demo;

import com.example.demo.entity.Don;
import com.example.demo.service.LogistiqueService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
class DemoApplicationTests {

    @Autowired
    private LogistiqueService logistiqueService;

    @Test
    void testDeterminerMoyenTransport() {
        Don donFrais = new Don();
        donFrais.setCategorie("Frais");
        donFrais.setQuantite(10.0);
        
        String vehiculeFrais = logistiqueService.determinerMoyenTransport(donFrais, 5.0f);
        assertEquals("Véhicule Frigorifique (Obligatoire)", vehiculeFrais);

        Don donLourd = new Don();
        donLourd.setCategorie("Légumes frais/secs");
        donLourd.setQuantite(250.0);
        
        String vehiculeLourd = logistiqueService.determinerMoyenTransport(donLourd, 5.0f);
        assertEquals("Camionnette", vehiculeLourd);

        Don donStandard = new Don();
        donStandard.setCategorie("Fruits frais/secs");
        donStandard.setQuantite(50.0);
        
        String vehiculeStandard = logistiqueService.determinerMoyenTransport(donStandard, 2.0f);
        assertEquals("Véhicule Standard / Léger", vehiculeStandard);
    }
}



