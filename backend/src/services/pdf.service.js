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
            .text('Eventum - Gestión de Reservas y Eventos', 50, 75);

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

               // Forzar el color de texto oscuro para las filas (de lo contrario usa el fondo alterno)
               doc.fillColor('#1f2937');
               doc.text((reserva.id || 'N/A').toString(), 60, y + 6);
               doc.text(reserva.fecha_evento ? new Date(reserva.fecha_evento).toLocaleDateString() : 'N/A', 100, y + 6);
               doc.text(reserva.cliente || 'N/A', 200, y + 6);
               doc.text(`$${parseFloat(reserva.monto || 0).toLocaleString()}`, 400, y + 6);
               doc.text(reserva.estado || 'N/A', 480, y + 6);
            });
         } else {
            doc.fillColor('#6b7280').fontSize(10).text('No hay reservas recientes', 60, resY + 30);
         }

         // Pie de página
         const range = doc.bufferedPageRange();

         // Deshabilitar temporalmente el margen inferior
         const bottomMargin = doc.page.margins.bottom;
         doc.page.margins.bottom = 0;

         for (let i = range.start; i < range.start + range.count; i++) {
            doc.switchToPage(i);
            doc.fillColor('#9ca3af').fontSize(8).text(
               `Pagina ${i + 1} de ${range.count} - Generado por Eventum`,
               0,
               doc.page.height - 40,
               { align: 'center', width: doc.page.width }
            );
         }

         doc.page.margins.bottom = bottomMargin;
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
         const bottomMargin = doc.page.margins.bottom;
         doc.page.margins.bottom = 0;

         doc.fillColor('#9ca3b8')
            .fontSize(8)
            .font('Helvetica')
            .text(
               `Generado el ${new Date().toLocaleString()} - Eventum`,
               0,
               doc.page.height - 40,
               { align: 'center', width: doc.page.width }
            );

         doc.page.margins.bottom = bottomMargin;
         doc.end();
      } catch (error) {
         reject(error);
      }
   });
};

export const generarReporteUsuariosPDF = async (usuarios, res, filters) => {
   try {
      const doc = new PDFDocument({
         margin: 50,
         size: 'A4',
         layout: 'landscape',
         bufferPages: true
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=Reporte_Usuarios_${new Date().toISOString().split('T')[0]}.pdf`);

      doc.pipe(res);

      // Header
      doc.fillColor('#6366f1')
         .fontSize(24)
         .font('Helvetica-Bold')
         .text('Eventum', 50, 50);

      doc.fillColor('#1f2937')
         .fontSize(16)
         .text('Reporte de Usuarios', 50, 80);

      // Fecha de generación
      doc.fillColor('#6b7280')
         .fontSize(10)
         .font('Helvetica')
         .text(`Generado: ${new Date().toLocaleDateString('es-AR')}`, 50, 105);

      // Metadatos de filtros
      let topMargin = 130;
      doc.fillColor('#1f2937').fontSize(12).font('Helvetica-Bold').text('Filtros aplicados:', 50, topMargin);
      doc.font('Helvetica').fontSize(10);
      topMargin += 15;
      if (filters.search) { doc.text(`- Búsqueda: "${filters.search}"`, 60, topMargin); topMargin += 15; }
      if (filters.tipo) { doc.text(`- Tipo: ${filters.tipo.charAt(0).toUpperCase() + filters.tipo.slice(1)}`, 60, topMargin); topMargin += 15; }
      if (filters.estado) { doc.text(`- Estado: ${filters.estado.charAt(0).toUpperCase() + filters.estado.slice(1)}`, 60, topMargin); topMargin += 15; }
      doc.text(`- Total de registros exportados: ${usuarios.length}`, 60, topMargin); topMargin += 25;

      // Variables para tabla
      const tableTop = topMargin + 10;
      doc.font('Helvetica-Bold');
      doc.fillColor('#4b5563');

      // Dibujar cabeceras
      const headers = ['Nombre', 'Email', 'Teléfono', 'Tipo', 'Estado', 'Registro'];
      const columnWidths = [150, 180, 100, 100, 80, 80];
      let currentX = 50;

      headers.forEach((header, i) => {
         doc.text(header, currentX, tableTop);
         currentX += columnWidths[i];
      });

      doc.moveTo(50, tableTop + 15).lineTo(800, tableTop + 15).strokeColor('#e5e7eb').stroke();

      let rowY = tableTop + 25;
      doc.font('Helvetica').fontSize(10);

      usuarios.forEach((usuario) => {
         // Nueva página si es necesario
         if (rowY > 500) {
            doc.addPage({ layout: 'landscape', margin: 50 });
            rowY = 50;
            currentX = 50;
            doc.font('Helvetica-Bold').fillColor('#4b5563');
            headers.forEach((header, j) => {
               doc.text(header, currentX, rowY);
               currentX += columnWidths[j];
            });
            doc.moveTo(50, rowY + 15).lineTo(800, rowY + 15).strokeColor('#e5e7eb').stroke();
            rowY += 25;
            doc.font('Helvetica').fontSize(10);
         }

         currentX = 50;
         doc.fillColor('#1f2937');

         const nombre = `${usuario.nombre} ${usuario.apellido || ''}`.trim();
         doc.text(nombre, currentX, rowY, { width: columnWidths[0] - 10, ellipsis: true });
         currentX += columnWidths[0];

         doc.fillColor('#6b7280');
         doc.text(usuario.email || 'N/A', currentX, rowY, { width: columnWidths[1] - 10, ellipsis: true });
         currentX += columnWidths[1];

         doc.text(usuario.telefono || 'N/A', currentX, rowY, { width: columnWidths[2] - 10, ellipsis: true });
         currentX += columnWidths[2];

         doc.fillColor('#374151');
         const tipoStr = usuario.tipo === 'administrador' ? 'Admin' : (usuario.tipo === 'propietario' ? 'Propietario' : 'Cliente');
         doc.text(tipoStr, currentX, rowY, { width: columnWidths[3] - 10, ellipsis: true });
         currentX += columnWidths[3];

         const estadoStr = usuario.estado === 'activo' ? 'Activo' : (usuario.estado === 'suspendido' ? 'Suspendido' : 'Inactivo');
         if (usuario.estado === 'activo') doc.fillColor('#16a34a');
         else if (usuario.estado === 'suspendido') doc.fillColor('#dc2626');
         else doc.fillColor('#9ca3b8');

         doc.text(estadoStr, currentX, rowY, { width: columnWidths[4] - 10 });
         currentX += columnWidths[4];

         doc.fillColor('#6b7280');
         const fecha = new Date(usuario.fecha_registro).toLocaleDateString('es-AR');
         doc.text(fecha, currentX, rowY, { width: columnWidths[5] - 10 });

         rowY += 25;
         doc.moveTo(50, rowY - 10).lineTo(800, rowY - 10).strokeColor('#f3f4f6').stroke();
      });

      // Pie de página para todas las páginas
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
         doc.switchToPage(i);
         const bm = doc.page.margins.bottom;
         doc.page.margins.bottom = 0;

         doc.fillColor('#9ca3b8')
            .fontSize(8)
            .font('Helvetica')
            .text(
               `Eventum - Página ${i + 1} de ${range.count}`,
               0,
               doc.page.height - 40,
               { align: 'center', width: doc.page.width }
            );

         doc.page.margins.bottom = bm;
      }

      doc.end();

   } catch (error) {
      console.error('Error al generar PDF de usuarios:', error);
      if (!res.headersSent) {
         res.status(500).send('Error generando PDF');
      }
   }
};

export const generarReporteSalonesPDF = async (salones, res, filters) => {
   try {
      const doc = new PDFDocument({
         margin: 50,
         size: 'A4',
         layout: 'landscape',
         bufferPages: true
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=Reporte_Salones_${new Date().toISOString().split('T')[0]}.pdf`);

      doc.pipe(res);

      // Header
      doc.fillColor('#6366f1')
         .fontSize(24)
         .font('Helvetica-Bold')
         .text('Eventum', 50, 50);

      doc.fillColor('#1f2937')
         .fontSize(16)
         .text('Reporte de Salones', 50, 80);

      // Fecha de generación
      doc.fillColor('#6b7280')
         .fontSize(10)
         .font('Helvetica')
         .text(`Generado: ${new Date().toLocaleDateString('es-AR')}`, 50, 105);

      // Metadatos de filtros
      let topMargin = 130;
      doc.fillColor('#1f2937').fontSize(12).font('Helvetica-Bold').text('Filtros aplicados:', 50, topMargin);
      doc.font('Helvetica').fontSize(10);
      topMargin += 15;
      if (filters.busqueda) { doc.text(`- Búsqueda: "${filters.busqueda}"`, 60, topMargin); topMargin += 15; }
      if (filters.estado && filters.estado !== 'Todos') { doc.text(`- Estado: ${filters.estado}`, 60, topMargin); topMargin += 15; }
      if (filters.propietario && filters.propietario !== 'Todos') { doc.text(`- Propietario: ${filters.propietario}`, 60, topMargin); topMargin += 15; }
      if (filters.capacidad && filters.capacidad !== 'Todos') { doc.text(`- Capacidad: ${filters.capacidad}`, 60, topMargin); topMargin += 15; }
      doc.text(`- Total de registros exportados: ${salones.length}`, 60, topMargin); topMargin += 25;

      // Variables para tabla
      const tableTop = topMargin + 10;
      doc.font('Helvetica-Bold');
      doc.fillColor('#4b5563');

      // Dibujar cabeceras
      const headers = ['Nombre', 'Propietario', 'Ubicación', 'Capacidad', 'Reservas', 'Estado'];
      const columnWidths = [180, 150, 150, 90, 80, 80];
      let currentX = 50;

      headers.forEach((header, i) => {
         doc.text(header, currentX, tableTop);
         currentX += columnWidths[i];
      });

      doc.moveTo(50, tableTop + 15).lineTo(800, tableTop + 15).strokeColor('#e5e7eb').stroke();

      let rowY = tableTop + 25;
      doc.font('Helvetica').fontSize(10);

      salones.forEach((salon) => {
         // Nueva página si es necesario
         if (rowY > 500) {
            doc.addPage({ layout: 'landscape', margin: 50 });
            rowY = 50;
            currentX = 50;
            doc.font('Helvetica-Bold').fillColor('#4b5563');
            headers.forEach((header, j) => {
               doc.text(header, currentX, rowY);
               currentX += columnWidths[j];
            });
            doc.moveTo(50, rowY + 15).lineTo(800, rowY + 15).strokeColor('#e5e7eb').stroke();
            rowY += 25;
            doc.font('Helvetica').fontSize(10);
         }

         currentX = 50;
         doc.fillColor('#1f2937');

         doc.text(salon.nombre || 'N/A', currentX, rowY, { width: columnWidths[0] - 10, ellipsis: true });
         currentX += columnWidths[0];

         doc.fillColor('#6b7280');
         doc.text(salon.propietario || 'N/A', currentX, rowY, { width: columnWidths[1] - 10, ellipsis: true });
         currentX += columnWidths[1];

         doc.text(salon.ubicacion || 'N/A', currentX, rowY, { width: columnWidths[2] - 10, ellipsis: true });
         currentX += columnWidths[2];

         doc.text(salon.capacidad ? `${salon.capacidad} pers.` : 'N/A', currentX, rowY, { width: columnWidths[3] - 10, ellipsis: true });
         currentX += columnWidths[3];

         doc.text(salon.reservas ? salon.reservas.toString() : '0', currentX, rowY, { width: columnWidths[4] - 10, ellipsis: true });
         currentX += columnWidths[4];

         const estadoStr = salon.estado || 'N/A';
         if (estadoStr === 'Activo') doc.fillColor('#16a34a');
         else if (estadoStr === 'Pendiente') doc.fillColor('#ca8a04');
         else doc.fillColor('#dc2626');

         doc.text(estadoStr, currentX, rowY, { width: columnWidths[5] - 10 });

         rowY += 25;
         doc.moveTo(50, rowY - 10).lineTo(800, rowY - 10).strokeColor('#f3f4f6').stroke();
      });

      // Pie de página
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
         doc.switchToPage(i);
         const bm = doc.page.margins.bottom;
         doc.page.margins.bottom = 0;

         doc.fillColor('#9ca3b8')
            .fontSize(8)
            .font('Helvetica')
            .text(
               `Eventum - Página ${i + 1} de ${range.count}`,
               0,
               doc.page.height - 40,
               { align: 'center', width: doc.page.width }
            );

         doc.page.margins.bottom = bm;
      }

      doc.end();

   } catch (error) {
      console.error('Error al generar PDF de salones:', error);
      if (!res.headersSent) {
         res.status(500).send('Error generando PDF');
      }
   }
};

export const generarReporteDashboardAdminPDF = async (stats, tendencia, topSalones, periodo, res) => {
   try {
      const doc = new PDFDocument({
         margin: 50,
         size: 'A4',
         bufferPages: true
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=Reporte_Dashboard_Admin_${new Date().toISOString().split('T')[0]}.pdf`);

      doc.pipe(res);

      // --- ENCABEZADO ---
      doc.rect(0, 0, doc.page.width, 140).fill('#10b981'); // Emerald 500

      doc.fillColor('#ffffff')
         .fontSize(24)
         .font('Helvetica-Bold')
         .text('REPORTE DEL DASHBOARD', 50, 45);

      doc.fontSize(12)
         .font('Helvetica')
         .text('Eventum - Panel de Control Admistrativo', 50, 75);

      doc.fontSize(10)
         .font('Helvetica')
         .text(`Generado el: ${new Date().toLocaleString()}`, 50, 95);

      // --- FILTROS ---
      let textPeriodo = "Este mes";
      if (periodo === 3) textPeriodo = "Últimos 3 meses";
      else if (periodo === 6) textPeriodo = "Últimos 6 meses";
      else if (periodo === 12) textPeriodo = "Último año";

      doc.fillColor('#1f2937')
         .fontSize(12)
         .font('Helvetica-Bold')
         .text(`Filtro aplicado: ${textPeriodo}`, 50, 160);

      // --- MÉTRICAS PRINCIPALES ---
      doc.fontSize(16).text('Métricas Principales', 50, 190);

      const drawCard = (x, y, title, value, changeText = null, changeIsPositive = true) => {
         doc.rect(x, y, 220, 60).fill('#f9fafb');
         doc.fillColor('#4b5563').fontSize(10).font('Helvetica').text(title, x + 15, y + 15);
         doc.fillColor('#111827').fontSize(18).font('Helvetica-Bold').text(value, x + 15, y + 32);
         if (changeText !== null) {
            doc.fillColor(changeIsPositive ? '#16a34a' : '#dc2626')
               .fontSize(9)
               .text(`${changeIsPositive ? '+' : ''}${changeText}% vs ant.`, x + 140, y + 36);
         }
      };

      const statY1 = 220;
      const statY2 = 290;
      const statY3 = 360;

      drawCard(50, statY1, 'Usuarios Totales', stats.totalUsuarios?.toLocaleString() || "0", stats.cambioUsuarios, stats.cambioUsuarios >= 0);
      drawCard(290, statY1, 'Salones Activos', stats.salonesActivos?.toLocaleString() || "0");

      drawCard(50, statY2, 'Ingresos del Periodo', `$${(stats.ingresosMes || 0).toLocaleString()}`, stats.cambioIngresos, stats.cambioIngresos >= 0);
      drawCard(290, statY2, 'Reservas del Periodo', stats.reservasMes?.toLocaleString() || "0", stats.cambioReservas, stats.cambioReservas >= 0);

      drawCard(50, statY3, 'Tasa de Conversión (%)', `${stats.tasaConversion || 0}%`);
      drawCard(290, statY3, 'Usuarios Nuevos Periodo', stats.usuariosNuevosHoy?.toLocaleString() || "0");

      // --- RESUMEN OPERATIVO ---
      doc.fontSize(16).fillColor('#1f2937').font('Helvetica-Bold').text('Resumen Operativo', 50, 450);

      doc.rect(50, 480, 220, 60).fill('#eef2ff');
      doc.fillColor('#4b5563').fontSize(10).font('Helvetica').text('Solicitudes Para Revisar', 65, 495);
      doc.fillColor('#4338ca').fontSize(18).font('Helvetica-Bold').text(stats.solicitudesPendientes?.toString() || "0", 65, 512);

      doc.rect(290, 480, 220, 60).fill('#fef2f2');
      doc.fillColor('#4b5563').fontSize(10).font('Helvetica').text('Reportes Sin Resolver', 305, 495);
      doc.fillColor('#b91c1c').fontSize(18).font('Helvetica-Bold').text(stats.reportesSinResolver?.toString() || "0", 305, 512);

      doc.rect(50, 550, 220, 60).fill('#f0fdf4');
      doc.fillColor('#4b5563').fontSize(10).font('Helvetica').text('Usuarios Activos', 65, 565);
      doc.fillColor('#15803d').fontSize(18).font('Helvetica-Bold').text(stats.usuariosActivos?.toString() || "0", 65, 582);

      const ticketPromedio = stats.reservasMes > 0 ? (stats.ingresosMes / stats.reservasMes) : 0;
      doc.rect(290, 550, 220, 60).fill('#f8fafc');
      doc.fillColor('#4b5563').fontSize(10).font('Helvetica').text('Ticket Promedio', 305, 565);
      doc.fillColor('#0f172a').fontSize(18).font('Helvetica-Bold').text('$' + Math.round(ticketPromedio).toLocaleString(), 305, 582);



      // --- TENDENCIA DE RESERVAS ---
      doc.addPage();
      doc.fillColor('#1f2937').fontSize(16).font('Helvetica-Bold').text('Tendencia de Reservas', 50, 50);

      let tableY = 80;
      doc.rect(50, tableY, 460, 25).fill('#374151');
      doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold');
      doc.text('Mes', 65, tableY + 8);
      doc.text('Reservas', 200, tableY + 8);
      doc.text('Ingresos ($)', 350, tableY + 8);

      if (tendencia && tendencia.length > 0) {
         tendencia.forEach((item, index) => {
            const y = tableY + 25 + (index * 25);
            if (index % 2 === 0) doc.rect(50, y, 460, 25).fill('#f3f4f6');
            else doc.rect(50, y, 460, 25).fill('#ffffff');

            doc.fillColor('#1f2937').font('Helvetica');
            doc.text(item.mes || 'N/A', 65, y + 8);
            doc.text((item.reservas || 0).toString(), 200, y + 8);
            doc.text(`$${(item.ingresos || 0).toLocaleString()}`, 350, y + 8);
         });
      } else {
         doc.fillColor('#94a3b8').fontSize(10).font('Helvetica').text('No hay datos disponibles', 65, tableY + 40);
      }

      // --- TOP SALONES ---
      let startTopY = tableY + 50 + ((tendencia ? tendencia.length : 1) * 25);
      if (startTopY > 600) {
         doc.addPage();
         startTopY = 50;
      }

      doc.fillColor('#1f2937').fontSize(16).font('Helvetica-Bold').text('Top Salones Más Reservados', 50, startTopY);

      let topY = startTopY + 30;
      doc.rect(50, topY, 460, 25).fill('#374151');
      doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold');
      doc.text('Salón', 65, topY + 8);
      doc.text('Total Reservas', 350, topY + 8);

      if (topSalones && topSalones.length > 0) {
         topSalones.forEach((salon, index) => {
            const y = topY + 25 + (index * 25);
            if (index % 2 === 0) doc.rect(50, y, 460, 25).fill('#f3f4f6');
            else doc.rect(50, y, 460, 25).fill('#ffffff');

            doc.fillColor('#1f2937').font('Helvetica');
            doc.text(salon.nombre || 'N/A', 65, y + 8, { width: 250, ellipsis: true });
            doc.text((salon.reservas || 0).toString(), 350, y + 8);
         });
      }

      // --- ACTIVIDAD RECIENTE ---
      let startActY = topY + 50 + ((topSalones ? topSalones.length : 1) * 25);
      if (startActY > 600 || (stats.actividadReciente && stats.actividadReciente.length > 0 && startActY + (stats.actividadReciente.length * 30) > doc.page.height - 50)) {
         doc.addPage();
         startActY = 50;
      }

      if (stats.actividadReciente && stats.actividadReciente.length > 0) {
         doc.fillColor('#1f2937').fontSize(16).font('Helvetica-Bold').text('Actividad Reciente (Últimas 24h)', 50, startActY);
         let actY = startActY + 30;

         stats.actividadReciente.forEach((act, index) => {
            doc.rect(50, actY, 460, 30).fill(index % 2 === 0 ? '#f9fafb' : '#ffffff');
            doc.fillColor('#1f2937').fontSize(11).font('Helvetica').text(act.texto || '', 65, actY + 10, { width: 330, ellipsis: true });
            doc.fillColor('#6b7280').fontSize(10).text(act.tiempo || '', 400, actY + 10, { width: 100, align: 'right' });
            actY += 30;
         });
      }

      // Pie de página
      const range = doc.bufferedPageRange();
      const bottomMargin = doc.page.margins.bottom;
      for (let i = range.start; i < range.start + range.count; i++) {
         doc.switchToPage(i);
         doc.page.margins.bottom = 0;
         doc.fillColor('#9ca3af').fontSize(8).font('Helvetica').text(
            `Página ${i + 1} de ${range.count} - Generado por Eventum`,
            0,
            doc.page.height - 40,
            { align: 'center', width: doc.page.width }
         );
         doc.page.margins.bottom = bottomMargin;
      }

      doc.end();
   } catch (error) {
      console.error('Error generando PDF del Dashboard Admin:', error);
      if (!res.headersSent) {
         res.status(500).json({ error: 'Error al generar el reporte PDF' });
      }
   }
};