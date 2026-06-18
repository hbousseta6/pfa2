package com.example.demo.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.example.demo.enums.StatutDistribution;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "distributions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Distribution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "association_id")
    private Association1 association;

    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime date = LocalDateTime.now();

    private Float quantiteDistribuee;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutDistribution statut = StatutDistribution.PLANIFIEE;

    @Column(columnDefinition = "TEXT")
    private String rapport;

    private Integer nbBeneficiaires;

    @ManyToMany
    @JoinTable(
        name = "distribution_stocks",
        joinColumns = @JoinColumn(name = "distribution_id"),
        inverseJoinColumns = @JoinColumn(name = "stock_id")
    )
    @Builder.Default
    private List<Stock> stocks = new ArrayList<>();

    @ManyToMany
    @JoinTable(
        name = "distribution_beneficiaires",
        joinColumns = @JoinColumn(name = "distribution_id"),
        inverseJoinColumns = @JoinColumn(name = "beneficiaire_id")
    )
    @Builder.Default
    private List<Beneficiaire> beneficiaires = new ArrayList<>();
}
