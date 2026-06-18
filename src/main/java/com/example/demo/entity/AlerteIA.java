package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "alertes_ia")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlerteIA {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String type;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    private Float scoreAnomalie;

    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime dateDetection = LocalDateTime.now();

    @Column(nullable = false)
    @Builder.Default
    private Boolean estTraitee = false;

    @Column(columnDefinition = "TEXT")
    private String recommandation;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "don_id")
    private Don don;
}