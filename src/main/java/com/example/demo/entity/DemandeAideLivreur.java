package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "demandes_aide_livreur")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DemandeAideLivreur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "livreur_id", nullable = false)
    private Livreur livreur;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "collecte_id", nullable = false)
    private Collecte collecte;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "benevole_id")
    private Benevole benevole;

    @Column(nullable = false)
    @Builder.Default
    private String statut = "EN_ATTENTE"; // EN_ATTENTE, ACCEPTEE

    @Builder.Default
    private LocalDateTime dateCreation = LocalDateTime.now();
}
