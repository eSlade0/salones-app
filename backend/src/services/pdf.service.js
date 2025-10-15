import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Genera un comprobante de reserva en PDF
 * @param {Object} reservaData - Datos completos de la reserva
 * @returns {Promise<Buffer>} Buffer del PDF generado
 */
export const generarComprobantePDF = async (reservaData) => {
  return new Promise((resolve, reject) => {
    try {
      // Crear documento PDF
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });

      // Almacenar chunks del PDF
      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // ========== ENCABEZADO ==========
      doc.fontSize(24)
         .fillColor('#059669')
         .text('COMPROBANTE DE RESERVA', { align: 'center' });
      
      doc.moveDown(0.5);
      doc.fontSize(10)
         .fillColor('#666')
         .text('Eventum - Sistema de Gestión de Salones', { align: 'center' });
      
      doc.moveDown(0.3);
      doc.fontSize(9)
         .text(`Fecha de emisión: ${new Date().toLocaleDateString('es-AR', {
           day: '2-digit',
           month: '2-digit',
           year: 'numeric',
           hour: '2-digit',
           minute: '2-digit'
         })}`, { align: 'center' });

      // Línea separadora
      doc.moveDown(1);
      doc.strokeColor('#059669')
         .lineWidth(2)
         .moveTo(50, doc.y)
         .lineTo(545, doc.y)
         .stroke();

      doc.moveDown(1.5);

      // ========== CÓDIGO DE RESERVA ==========
      const yCodigoReserva = doc.y;
      doc.roundedRect(50, yCodigoReserva, 495, 50, 5)
         .fillAndStroke('#f0fdf4', '#059669');
      
      doc.fontSize(12)
         .fillColor('#059669')
         .text('Código de Reserva', 60, yCodigoReserva + 12, { continued: false });
      
      doc.fontSize(18)
         .fillColor('#047857')
         .font('Helvetica-Bold')
         .text(reservaData.codigo_reserva || `RES-${reservaData.id}`, 60, yCodigoReserva + 28);

      // Estado
      const estadoColors = {
        'pendiente': { bg: '#fef3c7', text: '#92400e', label: 'PENDIENTE' },
        'confirmada': { bg: '#d1fae5', text: '#065f46', label: 'CONFIRMADA' },
        'pagada': { bg: '#dbeafe', text: '#1e40af', label: 'PAGADA' },
        'completada': { bg: '#e0e7ff', text: '#3730a3', label: 'COMPLETADA' },
        'cancelada': { bg: '#fee2e2', text: '#991b1b', label: 'CANCELADA' }
      };
      
      const estadoStyle = estadoColors[reservaData.estado] || estadoColors['pendiente'];
      
      doc.roundedRect(380, yCodigoReserva + 12, 155, 26, 5)
         .fillAndStroke(estadoStyle.bg, estadoStyle.text);
      
      doc.fontSize(14)
         .fillColor(estadoStyle.text)
         .font('Helvetica-Bold')
         .text(estadoStyle.label, 380, yCodigoReserva + 18, {
           width: 155,
           align: 'center'
         });

      doc.font('Helvetica');
      doc.moveDown(4);

      // ========== DATOS DEL SALÓN ==========
      const ySalon = doc.y;
      doc.fontSize(14)
         .fillColor('#059669')
         .font('Helvetica-Bold')
         .text('DATOS DEL SALÓN', 50, ySalon);

      doc.font('Helvetica');
      doc.moveDown(0.5);

      const datosColumnLeft = 50;
      const datosColumnRight = 300;
      let currentY = doc.y;

      // Nombre del salón
      doc.fontSize(10)
         .fillColor('#666')
         .text('Salón:', datosColumnLeft, currentY);
      doc.fontSize(11)
         .fillColor('#000')
         .font('Helvetica-Bold')
         .text(reservaData.salon_nombre, datosColumnLeft + 80, currentY);

      // Dirección
      currentY += 20;
      doc.font('Helvetica')
         .fontSize(10)
         .fillColor('#666')
         .text('Dirección:', datosColumnLeft, currentY);
      doc.fontSize(10)
         .fillColor('#000')
         .text(reservaData.salon_direccion || 'No especificada', datosColumnLeft + 80, currentY, {
           width: 400
         });

      // Localidad
      if (reservaData.salon_localidad) {
        currentY += 20;
        doc.fontSize(10)
           .fillColor('#666')
           .text('Localidad:', datosColumnLeft, currentY);
        doc.fontSize(10)
           .fillColor('#000')
           .text(`${reservaData.salon_localidad}, ${reservaData.salon_provincia || 'Catamarca'}`, 
                 datosColumnLeft + 80, currentY);
      }

      doc.moveDown(2);

      // ========== DATOS DEL EVENTO ==========
      const yEvento = doc.y;
      doc.fontSize(14)
         .fillColor('#059669')
         .font('Helvetica-Bold')
         .text('DATOS DEL EVENTO', 50, yEvento);

      doc.font('Helvetica');
      doc.moveDown(0.5);

      currentY = doc.y;

      // Fecha del evento
      doc.fontSize(10)
         .fillColor('#666')
         .text('Fecha:', datosColumnLeft, currentY);
      doc.fontSize(11)
         .fillColor('#000')
         .font('Helvetica-Bold')
         .text(new Date(reservaData.fecha_evento + 'T00:00:00').toLocaleDateString('es-AR', {
           weekday: 'long',
           year: 'numeric',
           month: 'long',
           day: 'numeric'
         }), datosColumnLeft + 80, currentY);

      // Horario
      currentY += 20;
      doc.font('Helvetica')
         .fontSize(10)
         .fillColor('#666')
         .text('Horario:', datosColumnLeft, currentY);
      doc.fontSize(11)
         .fillColor('#000')
         .text(`${reservaData.hora_inicio} - ${reservaData.hora_fin}`, datosColumnLeft + 80, currentY);

      // Capacidad/Personas
      if (reservaData.cantidad_personas && reservaData.cantidad_personas > 0) {
        currentY += 20;
        doc.fontSize(10)
           .fillColor('#666')
           .text('Personas:', datosColumnLeft, currentY);
        doc.fontSize(11)
           .fillColor('#000')
           .text(`${reservaData.cantidad_personas} personas`, datosColumnLeft + 80, currentY);
      }

      // Extensión de horas
      if (reservaData.horas_extension && reservaData.horas_extension > 0) {
        currentY += 20;
        doc.fontSize(10)
           .fillColor('#666')
           .text('Extensión:', datosColumnLeft, currentY);
        doc.fontSize(10)
           .fillColor('#000')
           .text(`${reservaData.horas_extension} hora(s) adicional(es)`, datosColumnLeft + 80, currentY);
      }

      doc.moveDown(2);

      // ========== DATOS DEL CLIENTE ==========
      const yCliente = doc.y;
      doc.fontSize(14)
         .fillColor('#059669')
         .font('Helvetica-Bold')
         .text('DATOS DEL CLIENTE', 50, yCliente);

      doc.font('Helvetica');
      doc.moveDown(0.5);

      currentY = doc.y;

      // Nombre
      doc.fontSize(10)
         .fillColor('#666')
         .text('Nombre:', datosColumnLeft, currentY);
      doc.fontSize(11)
         .fillColor('#000')
         .text(reservaData.cliente_nombre, datosColumnLeft + 80, currentY);

      // Email
      currentY += 20;
      doc.fontSize(10)
         .fillColor('#666')
         .text('Email:', datosColumnLeft, currentY);
      doc.fontSize(10)
         .fillColor('#000')
         .text(reservaData.cliente_email, datosColumnLeft + 80, currentY);

      // Teléfono
      if (reservaData.cliente_telefono) {
        currentY += 20;
        doc.fontSize(10)
           .fillColor('#666')
           .text('Teléfono:', datosColumnLeft, currentY);
        doc.fontSize(10)
           .fillColor('#000')
           .text(reservaData.cliente_telefono, datosColumnLeft + 80, currentY);
      }

      doc.moveDown(2);

      // ========== RESUMEN DE PAGO ==========
      const yPago = doc.y;
      doc.roundedRect(50, yPago, 495, 100, 5)
         .fillAndStroke('#f0fdf4', '#059669');

      doc.fontSize(14)
         .fillColor('#059669')
         .font('Helvetica-Bold')
         .text('RESUMEN DE PAGO', 60, yPago + 15);

      doc.font('Helvetica');
      let paymentY = yPago + 40;

      // Precio base
      doc.fontSize(10)
         .fillColor('#666')
         .text('Precio base:', 60, paymentY);
      doc.fontSize(11)
         .fillColor('#000')
         .text(`$${parseFloat(reservaData.precio_total - (reservaData.precio_extension || 0)).toLocaleString('es-AR', {
           minimumFractionDigits: 2,
           maximumFractionDigits: 2
         })}`, 400, paymentY, { align: 'right', width: 125 });

      // Extensión
      if (reservaData.precio_extension && parseFloat(reservaData.precio_extension) > 0) {
        paymentY += 18;
        doc.fontSize(10)
           .fillColor('#666')
           .text('Extensión:', 60, paymentY);
        doc.fontSize(11)
           .fillColor('#000')
           .text(`$${parseFloat(reservaData.precio_extension).toLocaleString('es-AR', {
             minimumFractionDigits: 2,
             maximumFractionDigits: 2
           })}`, 400, paymentY, { align: 'right', width: 125 });
      }

      // Total
      paymentY += 25;
      doc.fontSize(12)
         .fillColor('#047857')
         .font('Helvetica-Bold')
         .text('TOTAL:', 60, paymentY);
      doc.fontSize(16)
         .fillColor('#047857')
         .text(`$${parseFloat(reservaData.precio_total).toLocaleString('es-AR', {
           minimumFractionDigits: 2,
           maximumFractionDigits: 2
         })}`, 400, paymentY, { align: 'right', width: 125 });

      doc.font('Helvetica');

      // ========== INFORMACIÓN DE SEÑA ==========
      if (reservaData.monto_sena && parseFloat(reservaData.monto_sena) > 0) {
        doc.moveDown(2);
        const ySena = doc.y;
        
        doc.roundedRect(50, ySena, 495, 60, 5)
           .fillAndStroke('#fef3c7', '#d97706');

        doc.fontSize(12)
           .fillColor('#92400e')
           .font('Helvetica-Bold')
           .text('💵 INFORMACIÓN DE SEÑA', 60, ySena + 12);

        doc.font('Helvetica')
           .fontSize(10)
           .fillColor('#78350f')
           .text(`Seña requerida (${reservaData.porcentaje_sena || 30}%):`, 60, ySena + 35);
        
        doc.fontSize(14)
           .font('Helvetica-Bold')
           .fillColor('#92400e')
           .text(`$${parseFloat(reservaData.monto_sena).toLocaleString('es-AR', {
             minimumFractionDigits: 2,
             maximumFractionDigits: 2
           })}`, 400, ySena + 33, { align: 'right', width: 125 });
      }

      // ========== NOTAS ==========
      if (reservaData.notas_cliente || reservaData.notas_propietario) {
        doc.moveDown(2);
        const yNotas = doc.y;

        doc.fontSize(12)
           .fillColor('#059669')
           .font('Helvetica-Bold')
           .text('📝 NOTAS', 50, yNotas);

        doc.font('Helvetica').moveDown(0.5);

        if (reservaData.notas_cliente) {
          doc.fontSize(9)
             .fillColor('#666')
             .text('Cliente:', 50, doc.y);
          doc.fontSize(10)
             .fillColor('#000')
             .text(reservaData.notas_cliente, 50, doc.y + 15, { width: 495 });
          doc.moveDown(0.5);
        }

        if (reservaData.notas_propietario) {
          doc.fontSize(9)
             .fillColor('#666')
             .text('Propietario:', 50, doc.y);
          doc.fontSize(10)
             .fillColor('#000')
             .text(reservaData.notas_propietario, 50, doc.y + 15, { width: 495 });
        }
      }

      // ========== FOOTER ==========
      const pageHeight = doc.page.height;
      const footerY = pageHeight - 100;

      doc.fontSize(8)
         .fillColor('#999')
         .text('Este comprobante es un documento válido de su reserva.', 50, footerY, {
           width: 495,
           align: 'center'
         });

      doc.fontSize(8)
         .fillColor('#999')
         .text('Para cualquier consulta, conserve este código de reserva.', 50, footerY + 15, {
           width: 495,
           align: 'center'
         });

      doc.fontSize(7)
         .fillColor('#ccc')
         .text('Eventum © 2025 - Sistema de Gestión de Salones', 50, footerY + 35, {
           width: 495,
           align: 'center'
         });

      // Finalizar documento
      doc.end();

    } catch (error) {
      console.error('Error al generar PDF:', error);
      reject(error);
    }
  });
};

/**
 * Genera y guarda el PDF en el sistema de archivos (opcional)
 * @param {Object} reservaData - Datos de la reserva
 * @param {String} outputPath - Ruta donde guardar el PDF
 * @returns {Promise<String>} Ruta del archivo guardado
 */
export const generarYGuardarPDF = async (reservaData, outputPath) => {
  try {
    const pdfBuffer = await generarComprobantePDF(reservaData);
    
    // Crear directorio si no existe
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // Guardar archivo
    fs.writeFileSync(outputPath, pdfBuffer);
    
    console.log(`✅ PDF guardado en: ${outputPath}`);
    return outputPath;
  } catch (error) {
    console.error('Error al guardar PDF:', error);
    throw error;
  }
};

export default {
  generarComprobantePDF,
  generarYGuardarPDF
};