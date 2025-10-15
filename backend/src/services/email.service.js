import nodemailer from 'nodemailer';

// Configurar el transporter de nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true para 465, false para otros puertos
  auth: {
    user: process.env.EMAIL_USER, // tu email
    pass: process.env.EMAIL_PASS, // tu contraseña de aplicación
  },
});

// Verificar la conexión
transporter.verify((error, success) => {
  if (error) {
    console.error('Error al configurar el servicio de email:', error);
  } else {
    console.log('✅ Servidor de email listo para enviar mensajes');
  }
});

// 🔹 FUNCIÓN HELPER PARA FORMATEAR FECHAS CORRECTAMENTE
const formatearFechaEmail = (fecha) => {
  if (!fecha) return 'Fecha no disponible';
  
  try {
    // Separar la fecha (formato YYYY-MM-DD)
    const fechaStr = fecha.toString().split('T')[0];
    const [year, month, day] = fechaStr.split('-');
    
    // Crear fecha sin problemas de zona horaria
    const fechaObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    
    return fechaObj.toLocaleDateString('es-AR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (error) {
    console.error('Error al formatear fecha:', error);
    return 'Fecha no disponible';
  }
};

/**
 * Enviar email de nueva reserva al propietario
 */
export const enviarEmailNuevaReserva = async (reservaData) => {
  const {
    propietarioEmail,
    propietarioNombre,
    clienteNombre,
    clienteEmail,
    clienteTelefono,
    salonNombre,
    fecha,
    horario,
    cantidadPersonas,
    precioTotal,
    mensaje,
  } = reservaData;

  // Validar y formatear precioTotal
  const precioFormateado = typeof precioTotal === 'number' 
    ? precioTotal.toLocaleString('es-AR')
    : parseFloat(precioTotal || 0).toLocaleString('es-AR');

  // 🔹 Formatear fecha correctamente
  const fechaFormateada = formatearFechaEmail(fecha);

  const mailOptions = {
    from: `"Eventum - Sistema de Reservas" <${process.env.EMAIL_USER}>`,
    to: propietarioEmail,
    subject: `🎉 Nueva Reserva Pendiente - ${salonNombre}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
          }
          .header {
            background-color: #059669;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 8px 8px 0 0;
          }
          .content {
            background-color: white;
            padding: 30px;
            border-radius: 0 0 8px 8px;
          }
          .info-section {
            margin: 20px 0;
            padding: 15px;
            background-color: #f0fdf4;
            border-left: 4px solid #059669;
            border-radius: 4px;
          }
          .info-row {
            margin: 10px 0;
          }
          .label {
            font-weight: bold;
            color: #059669;
          }
          .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #059669;
            color: white;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
          }
          .footer {
            text-align: center;
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📋 Nueva Reserva Pendiente</h1>
          </div>
          <div class="content">
            <p>Hola <strong>${propietarioNombre}</strong>,</p>
            <p>Tienes una nueva solicitud de reserva para tu salón <strong>${salonNombre}</strong>.</p>
            
            <div class="info-section">
              <h3>📅 Detalles de la Reserva</h3>
              <div class="info-row">
                <span class="label">Fecha:</span> ${fechaFormateada}
              </div>
              <div class="info-row">
                <span class="label">Horario:</span> ${horario}
              </div>
              <div class="info-row">
                <span class="label">Cantidad de personas:</span> ${cantidadPersonas}
              </div>
              <div class="info-row">
                <span class="label">Precio total:</span> $${precioFormateado}
              </div>
            </div>

            <div class="info-section">
              <h3>👤 Datos del Cliente</h3>
              <div class="info-row">
                <span class="label">Nombre:</span> ${clienteNombre}
              </div>
              <div class="info-row">
                <span class="label">Email:</span> ${clienteEmail}
              </div>
              <div class="info-row">
                <span class="label">Teléfono:</span> ${clienteTelefono}
              </div>
            </div>

            ${mensaje ? `
              <div class="info-section">
                <h3>💬 Mensaje del Cliente</h3>
                <p>${mensaje}</p>
              </div>
            ` : ''}

            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/owner/Reservas" class="button">
                Ver Reserva en el Panel
              </a>
            </div>

            <p style="margin-top: 30px;">
              <strong>⚠️ Importante:</strong> Esta reserva está pendiente de confirmación. 
              Por favor, ingresa a tu panel de administración para aceptarla o rechazarla.
            </p>
          </div>
          <div class="footer">
            <p>Este es un correo automático de Eventum - Sistema de Gestión de Salones</p>
            <p>Por favor no respondas a este correo</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de reserva enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email de reserva:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Enviar email de confirmación de reserva al cliente (inicial - pendiente)
 */
export const enviarEmailConfirmacionCliente = async (reservaData) => {
  const {
    clienteEmail,
    clienteNombre,
    salonNombre,
    fecha,
    horario,
    cantidadPersonas,
    precioTotal,
  } = reservaData;

  // Validar y formatear precioTotal
  const precioFormateado = typeof precioTotal === 'number' 
    ? precioTotal.toLocaleString('es-AR')
    : parseFloat(precioTotal || 0).toLocaleString('es-AR');

  // 🔹 Formatear fecha correctamente
  const fechaFormateada = formatearFechaEmail(fecha);

  const mailOptions = {
    from: `"Eventum - Sistema de Reservas" <${process.env.EMAIL_USER}>`,
    to: clienteEmail,
    subject: `✅ Solicitud de Reserva Recibida - ${salonNombre}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
          }
          .header {
            background-color: #059669;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 8px 8px 0 0;
          }
          .content {
            background-color: white;
            padding: 30px;
            border-radius: 0 0 8px 8px;
          }
          .info-section {
            margin: 20px 0;
            padding: 15px;
            background-color: #f0fdf4;
            border-left: 4px solid #059669;
            border-radius: 4px;
          }
          .info-row {
            margin: 10px 0;
          }
          .label {
            font-weight: bold;
            color: #059669;
          }
          .footer {
            text-align: center;
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Solicitud de Reserva Recibida</h1>
          </div>
          <div class="content">
            <p>Hola <strong>${clienteNombre}</strong>,</p>
            <p>Hemos recibido tu solicitud de reserva para <strong>${salonNombre}</strong>.</p>
            
            <div class="info-section">
              <h3>📅 Detalles de tu Reserva</h3>
              <div class="info-row">
                <span class="label">Fecha:</span> ${fechaFormateada}
              </div>
              <div class="info-row">
                <span class="label">Horario:</span> ${horario}
              </div>
              <div class="info-row">
                <span class="label">Cantidad de personas:</span> ${cantidadPersonas}
              </div>
              <div class="info-row">
                <span class="label">Precio total:</span> $${precioFormateado}
              </div>
            </div>

            <p>
              <strong>⏳ Tu reserva está pendiente de confirmación.</strong> 
              El propietario del salón revisará tu solicitud y te notificaremos cuando sea confirmada.
            </p>

            <p style="margin-top: 30px;">
              Puedes revisar el estado de tu reserva en tu panel de usuario.
            </p>
          </div>
          <div class="footer">
            <p>Este es un correo automático de Eventum - Sistema de Gestión de Salones</p>
            <p>Si tienes alguna pregunta, no dudes en contactarnos</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de confirmación enviado al cliente:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email al cliente:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 🆕 Enviar email con comprobante PDF adjunto cuando se confirma la reserva
 */
export const enviarEmailComprobanteReserva = async (reservaData, pdfBuffer) => {
  const {
    clienteEmail,
    clienteNombre,
    salonNombre,
    fecha_evento,
    hora_inicio,
    hora_fin,
    precio_total,
    codigo_reserva,
    monto_sena,
    porcentaje_sena
  } = reservaData;

  // 🔹 Usar los nombres de campos correctos de la BD
  const fecha = fecha_evento;
  const horario = `${hora_inicio} - ${hora_fin}`;
  const precioTotal = precio_total;

  // Validaciones y formateo
  const precioFormateado = parseFloat(precioTotal || 0).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const montoSenaFormateado = monto_sena ? parseFloat(monto_sena).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) : null;

  // 🔹 Formatear fecha correctamente
  const fechaFormateada = formatearFechaEmail(fecha);

  const mailOptions = {
    from: `"Eventum - Sistema de Reservas" <${process.env.EMAIL_USER}>`,
    to: clienteEmail,
    subject: `🎉 Reserva Confirmada - ${salonNombre} | ${codigo_reserva}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
          }
          .header {
            background-color: #059669;
            color: white;
            padding: 30px 20px;
            text-align: center;
            border-radius: 8px 8px 0 0;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
          }
          .content {
            background-color: white;
            padding: 30px;
            border-radius: 0 0 8px 8px;
          }
          .success-badge {
            background-color: #d1fae5;
            color: #065f46;
            padding: 8px 16px;
            border-radius: 20px;
            display: inline-block;
            font-weight: bold;
            margin: 10px 0;
          }
          .info-section {
            margin: 20px 0;
            padding: 15px;
            background-color: #f0fdf4;
            border-left: 4px solid #059669;
            border-radius: 4px;
          }
          .info-row {
            margin: 10px 0;
          }
          .label {
            font-weight: bold;
            color: #059669;
          }
          .highlight-box {
            background-color: #fef3c7;
            border: 2px solid #f59e0b;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #059669;
            color: white;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
            font-weight: bold;
          }
          .footer {
            text-align: center;
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 12px;
          }
          .attachment-note {
            background-color: #e0f2fe;
            border-left: 4px solid #0284c7;
            padding: 12px;
            margin: 20px 0;
            border-radius: 4px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 ¡Reserva Confirmada!</h1>
            <div class="success-badge">✓ CONFIRMADA</div>
          </div>
          <div class="content">
            <p>Hola <strong>${clienteNombre}</strong>,</p>
            <p>¡Excelentes noticias! Tu reserva para <strong>${salonNombre}</strong> ha sido confirmada.</p>
            
            <div class="info-section">
              <h3>📋 Código de Reserva</h3>
              <div style="text-align: center; font-size: 24px; color: #059669; font-weight: bold; padding: 10px;">
                ${codigo_reserva || 'RES-' + Math.random().toString(36).substr(2, 9).toUpperCase()}
              </div>
              <p style="text-align: center; margin: 5px 0; color: #666; font-size: 12px;">
                Conserva este código para cualquier consulta
              </p>
            </div>

            <div class="info-section">
              <h3>📅 Detalles de tu Reserva</h3>
              <div class="info-row">
                <span class="label">Fecha:</span> ${fechaFormateada}
              </div>
              <div class="info-row">
                <span class="label">Horario:</span> ${horario}
              </div>
              <div class="info-row">
                <span class="label">Precio total:</span> $${precioFormateado}
              </div>
            </div>

            ${monto_sena && parseFloat(monto_sena) > 0 ? `
              <div class="highlight-box">
                <h3 style="margin-top: 0; color: #92400e;">💵 Información de Seña</h3>
                <p style="margin: 10px 0;">
                  <strong>Seña requerida (${porcentaje_sena || 30}%):</strong> 
                  <span style="font-size: 18px; color: #92400e; font-weight: bold;">
                    $${montoSenaFormateado}
                  </span>
                </p>
                <p style="font-size: 14px; color: #78350f; margin: 5px 0;">
                  Por favor, coordina con el propietario el método de pago de la seña.
                </p>
              </div>
            ` : ''}

            <div class="attachment-note">
              <strong>📎 Comprobante adjunto</strong>
              <p style="margin: 8px 0 0 0; font-size: 14px;">
                Adjuntamos el comprobante oficial de tu reserva en formato PDF. 
                Guárdalo para presentarlo el día del evento.
              </p>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/profile" class="button">
                Ver Mi Reserva
              </a>
            </div>

            <p style="margin-top: 30px; padding: 15px; background-color: #f3f4f6; border-radius: 6px;">
              <strong>📌 Recordatorio:</strong> Si necesitas hacer algún cambio o tienes preguntas, 
              puedes contactar directamente con el propietario del salón o acceder a tu panel de usuario.
            </p>
          </div>
          <div class="footer">
            <p>Este es un correo automático de Eventum - Sistema de Gestión de Salones</p>
            <p>¡Gracias por confiar en nosotros!</p>
          </div>
        </div>
      </body>
      </html>
    `,
    attachments: pdfBuffer ? [
      {
        filename: `Comprobante_${codigo_reserva || 'Reserva'}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf'
      }
    ] : []
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email con comprobante PDF enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email con comprobante:', error);
    return { success: false, error: error.message };
  }
};

export default {
  enviarEmailNuevaReserva,
  enviarEmailConfirmacionCliente,
  enviarEmailComprobanteReserva
};