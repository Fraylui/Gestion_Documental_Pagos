package com.pontificia.elp.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "ciclos")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Ciclo {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_ciclo")
    private Integer idCiclo;
    
    @Column(name = "nombre", nullable = false, length = 100)
    private String nombre; // Ej: "Ciclo I", "Ciclo Básico", "Ciclo Avanzado"
    
    @Column(name = "descripcion", length = 500)
    private String descripcion;
    
    @Column(name = "duracion_anios", nullable = false)
    private Integer duracionAnios; // Duración en años (ej: 2, 3, 10)
    
    @Column(name = "orden", nullable = false)
    private Integer orden; // Orden del ciclo (1, 2, 3...) para ordenamiento
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "carrera_id", nullable = false)
    private Carrera carrera;
    
    @Column(name = "estado", length = 20)
    @Enumerated(EnumType.STRING)
    private EstadoCiclo estado;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Relaciones
    @OneToMany(mappedBy = "ciclo", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<Curso> cursos = new HashSet<>();
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (estado == null) {
            estado = EstadoCiclo.Activo;
        }
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    public enum EstadoCiclo {
        Activo, Inactivo
    }
}








