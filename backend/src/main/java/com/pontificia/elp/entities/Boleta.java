package com.pontificia.elp.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "boletas",
       uniqueConstraints = @UniqueConstraint(columnNames = {"docente_id", "periodo_id", "mes", "anio"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Boleta {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_boleta")
    private Integer idBoleta;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "docente_id", nullable = false)
    private Docente docente;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "periodo_id", nullable = false)
    private Periodo periodo;
    
    @Column(name = "mes", length = 20, nullable = false)
    private String mes;
    
    @Column(name = "anio", nullable = false)
    private Integer anio;
    
    @Column(name = "total_horas", precision = 6, scale = 2)
    private BigDecimal totalHoras = BigDecimal.ZERO;
    
    @Column(name = "total_clases")
    private Integer totalClases = 0;
    
    @Column(name = "total_asistencias")
    private Integer totalAsistencias = 0;
    
    @Column(name = "total_tardanzas")
    private Integer totalTardanzas = 0;
    
    @Column(name = "total_faltas")
    private Integer totalFaltas = 0;
    
    @Column(name = "subtotal", precision = 10, scale = 2)
    private BigDecimal subtotal = BigDecimal.ZERO;
    
    @Column(name = "descuentos", precision = 10, scale = 2)
    private BigDecimal descuentos = BigDecimal.ZERO;
    
    @Column(name = "total_neto", precision = 10, scale = 2)
    private BigDecimal totalNeto = BigDecimal.ZERO;
    
    @Column(name = "archivo_pdf", length = 500)
    private String archivoPdf;
    
    @Column(name = "archivo_excel", length = 500)
    private String archivoExcel;
    
    @Column(name = "estado", length = 30)
    @Enumerated(EnumType.STRING)
    private EstadoBoleta estado;
    
    @Column(name = "fecha_generacion")
    private LocalDateTime fechaGeneracion;
    
    @Column(name = "fecha_envio")
    private LocalDateTime fechaEnvio;
    
    @Column(name = "fecha_firma")
    private LocalDateTime fechaFirma;
    
    @Column(name = "firma_hash", length = 255)
    private String firmaHash;
    
    @Column(name = "observaciones", columnDefinition = "TEXT")
    private String observaciones;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        fechaGeneracion = LocalDateTime.now();
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (estado == null) {
            estado = EstadoBoleta.Generada;
        }
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    public enum EstadoBoleta {
        Generada, EnviadaRRHH, EnviadaDocente, Firmada, Pagada, Observada
    }
}
