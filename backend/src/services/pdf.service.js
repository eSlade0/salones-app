import PDFDocument from 'pdfkit';

export const pdfService = {
   generateStatsReport: async (data, res) => {
      try {
         // Validar que tenemos los datos necesarios
         if (!data || !data.metricas) {
            throw new Error('Datos insuficientes para generar el reporte');
         }

         const doc = new PDFDocument({
            margin: 50,
            size: 'A4',
            bufferPages: true
         });

         // Headers para la descarga
         res.setHeader('Content-Type', 'application/pdf');
         res.setHeader('Content-Disposition', `attachment; filename=Reporte_Estadisticas_${new Date().toISOString().split('T')[0]}.pdf`);

         doc.pipe(res);

         // --- ENCABEZADO ---
         doc.rect(0, 0, doc.page.width, 140).fill('#10b981'); // Emerald 500

         doc.fillColor('#ffffff')
            .fontSize(24)
            .font('Helvetica-Bold')
            .text('REPORTE DE RENDIMIENTO', 50, 45);

         doc.fontSize(12)
            .font('Helvetica')
            .text('Salones App - Gestión de Reservas y Eventos', 50, 75);

         doc.fontSize(10)
            .font('Helvetica')
            .text(`Generado el: ${new Date().toLocaleString()}`, 50, 95);

         // --- MÉTRICAS PRINCIPALES ---
         doc.fillColor('#1f2937') // Gray 800
            .fontSize(18)
            .font('Helvetica-Bold')
            .text('Métricas Principales', 50, 170);

         const startY = 200;
         const cardWidth = 240;
         const cardHeight = 80;

         const drawCard = (x, y, title, value, unit = '') => {
            doc.rect(x, y, cardWidth, cardHeight).fill('#f9fafb');
            doc.fillColor('#4b5563').fontSize(10).font('Helvetica').text(title, x + 15, y + 15);
            doc.fillColor('#111827').fontSize(20).font('Helvetica-Bold').text(`${value}${unit}`, x + 15, y + 35);
         };

         // Valores por defecto para evitar errores
         const metricas = data.metricas || {};
         const visitasTotales = metricas.visitasTotales?.valor || 0;
         const reservasTotales = metricas.reservasTotales?.valor || 0;
         const tasaConversion = metricas.tasaConversion?.valor || 0;
         const ingresosPromedio = metricas.ingresosPromedio?.valor || 0;

         drawCard(50, startY, 'Visitas Totales', visitasTotales);
         drawCard(310, startY, 'Reservas Totales', reservasTotales);
         drawCard(50, startY + 100, 'Tasa de Conversión', tasaConversion, '%');
         drawCard(310, startY + 100, 'Ingreso Promedio', `$${ingresosPromedio.toLocaleString()}`);

         // --- SECCIÓN: RESERVAS POR MES ---
         doc.fillColor('#1f2937')
            .fontSize(18)
            .font('Helvetica-Bold')
            .text('Resumen de Actividad', 50, 420);

         // Dibujar una tabla simple o lista para reservas por mes
         let tableY = 450;
         doc.rect(50, tableY, 500, 25).fill('#374151');
         doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold').text('Período / Mes', 65, tableY + 8);
         doc.text('Cantidad de Reservas', 350, tableY + 8);

         doc.fillColor('#1f2937').font('Helvetica');
         const reservasPorMes = data.reservasPorMes || [];
         if (reservasPorMes.length > 0) {
            reservasPorMes.forEach((item, index) => {
               const y = tableY + 25 + (index * 25);
               if (index % 2 === 0) doc.rect(50, y, 500, 25).fill('#f3f4f6');
               else doc.rect(50, y, 500, 25).fill('#ffffff');

               doc.fillColor('#1f2937').text(item.mes || 'N/A', 65, y + 8);
               doc.text((item.valor || 0).toString(), 350, y + 8);
            });
         } else {
            doc.fillColor('#94a3b8').fontSize(10).text('No hay datos disponibles', 65, tableY + 35);
         }

         // --- SECCIÓN: RENDIMIENTO ---
         doc.addPage();
         doc.rect(0, 0, doc.page.width, 50).fill('#10b981');
         doc.fillColor('#ffffff').fontSize(16).font('Helvetica-Bold').text('Detalles Adicionales', 50, 18);

         doc.fillColor('#111827').fontSize(14).font('Helvetica-Bold').text('Eficiencia y Clientes', 50, 80);

         const secondSectionY = 110;
         doc.fillColor('#4b5563').fontSize(11).font('Helvetica');

         const rendimiento = data.rendimiento || {};
         const clientes = data.clientes || {};
         const resenas = data.resenas || {};

         doc.text(`Eventos realizados este mes: ${rendimiento.eventosRealizados || 0}`, 50, secondSectionY);
         doc.text(`Horas de ocupación total: ${rendimiento.horasOcupadas || 0}h`, 50, secondSectionY + 20);
         doc.text(`Índice de ocupación: ${rendimiento.ocupacionPromedio || 0}%`, 50, secondSectionY + 40);

         doc.text(`Nuevos clientes captados: ${clientes.nuevos_clientes || clientes.nuevos || 0}`, 300, secondSectionY);
         doc.text(`Clientes que volvieron: ${clientes.clientes_recurrentes || clientes.recurrentes || 0}`, 300, secondSectionY + 20);
         doc.text(`Calificación promedio: ${resenas.promedio || 0} / 5`, 300, secondSectionY + 40);

         // --- RESERVAS RECIENTES ---
         doc.fillColor('#111827').fontSize(14).font('Helvetica-Bold').text('Historial Reciente de Reservas', 50, 200);

         let resY = 230;
         doc.rect(50, resY, 500, 20).fill('#10b981');
         doc.fillColor('#ffffff').fontSize(9).text('ID', 60, resY + 6);
         doc.text('Fecha', 100, resY + 6);
         doc.text('Cliente', 200, resY + 6);
         doc.text('Monto', 400, resY + 6);
         doc.text('Estado', 480, resY + 6);

         doc.fillColor('#1f2937');
         const reservasRecientes = data.reservasRecientes || [];
         if (reservasRecientes.length > 0) {
            reservasRecientes.slice(0, 15).forEach((reserva, index) => {
               const y = resY + 20 + (index * 20);
               if (index % 2 === 0) doc.rect(50, y, 500, 20).fill('#f9fafb');

               doc.text((reserva.id || 'N/A').toString(), 60, y + 6);
               doc.text(reserva.fecha_evento ? new Date(reserva.fecha_evento).toLocaleDateString() : 'N/A', 100, y + 6);
               doc.text(reserva.cliente || 'N/A', 200, y + 6);
               doc.text(`$${parseFloat(reserva.monto || 0).toLocaleString()}`, 400, y + 6);
               doc.text(reserva.estado || 'N/A', 480, y + 6);
            });
         } else {
            doc.fillColor('#94a3b8').fontSize(10).text('No hay reservas recientes', 60, resY + 30);
         }

         // Pie de página
         const range = doc.bufferedPageRange();
         for (let i = range.start; i < range.start + range.count; i++) {
            doc.switchToPage(i);
            doc.fillColor('#9ca3af').fontSize(8).text(
               `Pagina ${i + 1} de ${range.count} - Generado por Salones App`,
               50,
               doc.page.height - 40,
               { align: 'center' }
            );
         }

         doc.end();
      } catch (error) {
         console.error('Error generando PDF:', error);
         if (!res.headersSent) {
            res.status(500).json({ error: 'Error al generar el reporte PDF' });
         }
      }
   }
};

// Función para generar comprobante de reserva
export const generarComprobantePDF = async (datosReserva) => {
   return new Promise((resolve, reject) => {
      try {
         const doc = new PDFDocument({
            margin: 50,
            size: 'A4'
         });

         const chunks = [];
         doc.on('data', (chunk) => chunks.push(chunk));
         doc.on('end', () => resolve(Buffer.concat(chunks)));
         doc.on('error', reject);

         // Encabezado
         doc.rect(0, 0, doc.page.width, 120).fill('#10b981');
         doc.fillColor('#ffffff')
            .fontSize(28)
            .font('Helvetica-Bold')
            .text('COMPROBANTE DE RESERVA', 50, 40);

         doc.fontSize(12)
            .font('Helvetica')
            .text(`Código: #${datosReserva.id || 'N/A'}`, 50, 80);

         // Información del salón
         doc.fillColor('#1f2937')
            .fontSize(16)
            .font('Helvetica-Bold')
            .text('Información del Salón', 50, 150);

         doc.fontSize(11)
            .font('Helvetica')
            .fillColor('#4b5563')
            .text(`Nombre: ${datosReserva.salon_nombre || 'N/A'}`, 50, 180)
            .text(`Dirección: ${datosReserva.salon_direccion || 'N/A'}`, 50, 200)
            .text(`Capacidad: ${datosReserva.salon_capacidad || 'N/A'} personas`, 50, 220);

         // Información de la reserva
         doc.fillColor('#1f2937')
            .fontSize(16)
            .font('Helvetica-Bold')
            .text('Detalles de la Reserva', 50, 260);

         doc.fontSize(11)
            .font('Helvetica')
            .fillColor('#4b5563')
            .text(`Fecha del evento: ${datosReserva.fecha_evento ? new Date(datosReserva.fecha_evento).toLocaleDateString() : 'N/A'}`, 50, 290)
            .text(`Horario: ${datosReserva.hora_inicio || 'N/A'} - ${datosReserva.hora_fin || 'N/A'}`, 50, 310)
            .text(`Estado: ${datosReserva.estado || 'N/A'}`, 50, 330);

         // Información del cliente
         doc.fillColor('#1f2937')
            .fontSize(16)
            .font('Helvetica-Bold')
            .text('Información del Cliente', 50, 370);

         doc.fontSize(11)
            .font('Helvetica')
            .fillColor('#4b5563')
            .text(`Nombre: ${datosReserva.cliente_nombre || 'N/A'}`, 50, 400)
            .text(`Email: ${datosReserva.cliente_email || 'N/A'}`, 50, 420)
            .text(`Teléfono: ${datosReserva.cliente_telefono || 'N/A'}`, 50, 440);

         // Detalles de pago
         doc.fillColor('#1f2937')
            .fontSize(16)
            .font('Helvetica-Bold')
            .text('Detalles de Pago', 50, 480);

         const precioBase = parseFloat(datosReserva.precio_total || 0);
         const precioExtension = parseFloat(datosReserva.precio_extension || 0);
         const total = precioBase + precioExtension;

         doc.fontSize(11)
            .font('Helvetica')
            .fillColor('#4b5563')
            .text(`Precio base: $${precioBase.toLocaleString()}`, 50, 510)
            .text(`Extensión: $${precioExtension.toLocaleString()}`, 50, 530)
            .text(`Total: $${total.toLocaleString()}`, 50, 550)
            .font('Helvetica-Bold');

         // Mensaje adicional
         if (datosReserva.mensaje) {
            doc.fillColor('#1f2937')
               .fontSize(16)
               .font('Helvetica-Bold')
               .text('Mensaje', 50, 590);

            doc.fontSize(10)
               .font('Helvetica')
               .fillColor('#4b5563')
               .text(datosReserva.mensaje, 50, 620, { width: 500 });
         }

         // Pie de página
         doc.fillColor('#9ca3b8')
            .fontSize(8)
            .font('Helvetica')
            .text(
               `Generado el ${new Date().toLocaleString()} - Salones App`,
               50,
               doc.page.height - 50,
               { align: 'center', width: doc.page.width - 100 }
            );

         doc.end();
      } catch (error) {
         reject(error);
      }
   });
};