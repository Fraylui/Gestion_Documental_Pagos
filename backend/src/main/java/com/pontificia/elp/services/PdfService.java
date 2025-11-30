package com.pontificia.elp.services;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.pontificia.elp.dto.BoletaResponse;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;

@Service
public class PdfService {

    public byte[] generarPdfBoleta(BoletaResponse boleta) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(baos);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);

        try {
            // Fuentes
            PdfFont fontBold = PdfFontFactory.createFont(com.itextpdf.io.font.constants.StandardFonts.HELVETICA_BOLD);
            PdfFont fontNormal = PdfFontFactory.createFont(com.itextpdf.io.font.constants.StandardFonts.HELVETICA);

            // Encabezado
            Paragraph header = new Paragraph("BOLETA DE PAGO")
                    .setFont(fontBold)
                    .setFontSize(18)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(20);
            document.add(header);

            // Información de la institución
            Paragraph institucion = new Paragraph("SISTEMA DE GESTIÓN DOCUMENTAL Y PAGOS")
                    .setFont(fontNormal)
                    .setFontSize(12)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(30);
            document.add(institucion);

            // Información del docente
            Paragraph docenteInfo = new Paragraph()
                    .setFont(fontNormal)
                    .setFontSize(10)
                    .setMarginBottom(15);
            docenteInfo.add(new Paragraph("DOCENTE: " + boleta.getDocenteNombre())
                    .setFont(fontBold));
            docenteInfo.add(new Paragraph("CÓDIGO: " + boleta.getCodigoDocente()));
            docenteInfo.add(new Paragraph("PERÍODO: " + boleta.getPeriodoNombre()));
            docenteInfo.add(new Paragraph("MES: " + boleta.getMes() + " " + boleta.getAnio()));
            document.add(docenteInfo);

            // Tabla de información
            Table infoTable = new Table(UnitValue.createPercentArray(new float[]{1, 1}))
                    .useAllAvailableWidth()
                    .setMarginBottom(20);

            infoTable.addCell(createCell("Total Clases Programadas", String.valueOf(boleta.getTotalClases()), fontNormal, fontBold));
            infoTable.addCell(createCell("Total Asistencias", String.valueOf(boleta.getTotalAsistencias()), fontNormal, fontBold));
            infoTable.addCell(createCell("Total Tardanzas", String.valueOf(boleta.getTotalTardanzas()), fontNormal, fontBold));
            infoTable.addCell(createCell("Total Faltas", String.valueOf(boleta.getTotalFaltas()), fontNormal, fontBold));
            infoTable.addCell(createCell("Total Horas Trabajadas", boleta.getTotalHoras() != null ? boleta.getTotalHoras().toString() + "h" : "0h", fontNormal, fontBold));

            document.add(infoTable);

            // Tabla de montos
            Table montoTable = new Table(UnitValue.createPercentArray(new float[]{2, 1}))
                    .useAllAvailableWidth()
                    .setMarginBottom(20);

            montoTable.addCell(createCell("SUBTOTAL", "", fontNormal, fontBold));
            montoTable.addCell(createCell("", "S/ " + formatDecimal(boleta.getSubtotal()), fontNormal, fontBold));

            montoTable.addCell(createCell("DESCUENTOS", "", fontNormal, fontBold));
            montoTable.addCell(createCell("", "S/ " + formatDecimal(boleta.getDescuentos()), fontNormal, fontBold));

            montoTable.addCell(createCell("TOTAL NETO A PAGAR", "", fontBold, fontBold)
                    .setBackgroundColor(ColorConstants.LIGHT_GRAY));
            montoTable.addCell(createCell("", "S/ " + formatDecimal(boleta.getTotalNeto()), fontBold, fontBold)
                    .setBackgroundColor(ColorConstants.LIGHT_GRAY));

            document.add(montoTable);

            // Estado y observaciones
            if (boleta.getObservaciones() != null && !boleta.getObservaciones().isEmpty()) {
                Paragraph observaciones = new Paragraph()
                        .setFont(fontNormal)
                        .setFontSize(10)
                        .setMarginTop(20);
                observaciones.add(new Paragraph("OBSERVACIONES:")
                        .setFont(fontBold));
                observaciones.add(new Paragraph(boleta.getObservaciones()));
                document.add(observaciones);
            }

            Paragraph estado = new Paragraph()
                    .setFont(fontNormal)
                    .setFontSize(10)
                    .setMarginTop(15);
            estado.add(new Paragraph("ESTADO: " + boleta.getEstado())
                    .setFont(fontBold));

            if (boleta.getFechaGeneracion() != null) {
                estado.add(new Paragraph("Fecha de Generación: " + 
                        boleta.getFechaGeneracion().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))));
            }

            document.add(estado);

            // Pie de página
            Paragraph footer = new Paragraph()
                    .setFont(fontNormal)
                    .setFontSize(8)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginTop(30)
                    .setBorderTop(new com.itextpdf.layout.borders.SolidBorder(ColorConstants.GRAY, 1));
            footer.add(new Paragraph("Este documento es generado automáticamente por el sistema."));
            footer.add(new Paragraph("Para consultas, contacte al área de Contabilidad y Finanzas."));
            document.add(footer);

        } finally {
            document.close();
        }

        return baos.toByteArray();
    }

    private com.itextpdf.layout.element.Cell createCell(String label, String value, PdfFont labelFont, PdfFont valueFont) {
        com.itextpdf.layout.element.Cell cell = new com.itextpdf.layout.element.Cell();
        if (!label.isEmpty()) {
            cell.add(new Paragraph(label).setFont(labelFont).setFontSize(10));
        }
        if (!value.isEmpty()) {
            cell.add(new Paragraph(value).setFont(valueFont).setFontSize(10));
        }
        cell.setPadding(8);
        return cell;
    }

    private String formatDecimal(BigDecimal value) {
        if (value == null) {
            return "0.00";
        }
        return String.format("%.2f", value);
    }
}

