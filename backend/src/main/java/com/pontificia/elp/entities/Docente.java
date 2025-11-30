package com.pontificia.elp.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "docentes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Docente {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_docente")
    private Integer idDocente;
    
    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", unique = true, nullable = false)
    private Usuario usuario;
    
    @Column(name = "codigo_docente", length = 20, unique = true, nullable = false)
    private String codigoDocente;
    
    @Column(name = "tipo_contrato", length = 30, nullable = false)
    @Enumerated(EnumType.STRING)
    private TipoContrato tipoContrato;
    
    @Column(name = "tarifa_hora", precision = 10, scale = 2, nullable = false)
    private BigDecimal tarifaHora;
    
    @Column(name = "cuenta_bancaria", length = 50)
    private String cuentaBancaria;
    
    @Column(name = "banco", length = 100)
    private String banco;
    
    @Column(name = "estado", length = 20)
    @Enumerated(EnumType.STRING)
    private EstadoDocente estado;
    
    @Column(name = "fecha_ingreso")
    private LocalDate fechaIngreso;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Relaciones (comentadas para evitar referencias circulares en JSON)
    // @OneToMany(mappedBy = "docente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    // private Set<Horario> horarios = new HashSet<>();
    
    // @OneToMany(mappedBy = "docente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    // private Set<Asistencia> asistencias = new HashSet<>();
    
    // @OneToMany(mappedBy = "docente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    // private Set<Boleta> boletas = new HashSet<>();
    
    // @OneToMany(mappedBy = "docente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    // private Set<DocumentoDestinatario> documentosDestinatarios = new HashSet<>();
    
    // @OneToMany(mappedBy = "docente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    // private Set<Tramite> tramites = new HashSet<>();
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (estado == null) {
            estado = EstadoDocente.Activo;
        }
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    public enum TipoContrato {
        TiempoCompleto, TiempoParcial
    }
    
    public enum EstadoDocente {
        Activo, Licencia, Cesado
    }
}
