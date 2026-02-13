import nodemailer from 'nodemailer';
import { EMAIL_CONFIG, FRONTEND_URL } from '../config.js';

// Configurar el transporter de nodemailer
const transporter = nodemailer.createTransport({
  host: EMAIL_CONFIG.host,
  port: EMAIL_CONFIG.port,
  secure: EMAIL_CONFIG.secure,
  auth: {
    user: EMAIL_CONFIG.user,
    pass: EMAIL_CONFIG.pass,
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

// 🔹 CONFIGURACIÓN CENTRALIZADA
const config = {
  frontendUrl: FRONTEND_URL,
  email: {
    from: EMAIL_CONFIG.from,
    fromName: EMAIL_CONFIG.fromName
  }
};

// 🔹 FUNCIÓN HELPER PARA FORMATEAR FECHAS
const formatearFechaEmail = (fecha) => {
  if (!fecha) return 'Fecha no disponible';

  try {
    const fechaStr = fecha.toString().split('T')[0];
    const [year, month, day] = fechaStr.split('-');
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

// 🔹 FUNCIÓN HELPER PARA FORMATEAR PRECIOS
const formatearPrecio = (precio, opciones = {}) => {
  const valor = typeof precio === 'number' ? precio : parseFloat(precio || 0);
  const opcionesDefecto = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...opciones
  };
  return valor.toLocaleString('es-AR', opcionesDefecto);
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

  const precioFormateado = formatearPrecio(precioTotal);
  const fechaFormateada = formatearFechaEmail(fecha);

  const mailOptions = {
    from: `"${config.email.fromName}" <${config.email.from}>`,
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
              <a href="${config.frontendUrl}/owner/Reservas" class="button">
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
 * Enviar email de confirmación inicial al cliente (pendiente)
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

  const precioFormateado = formatearPrecio(precioTotal);
  const fechaFormateada = formatearFechaEmail(fecha);

  const mailOptions = {
    from: `"${config.email.fromName}" <${config.email.from}>`,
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
 * Enviar email con comprobante PDF cuando se confirma la reserva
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

  const fecha = fecha_evento;
  const horario = `${hora_inicio} - ${hora_fin}`;
  const precioTotal = precio_total;

  const precioFormateado = formatearPrecio(precioTotal);
  const montoSenaFormateado = monto_sena ? formatearPrecio(monto_sena) : null;
  const fechaFormateada = formatearFechaEmail(fecha);

  const mailOptions = {
    from: `"${config.email.fromName}" <${config.email.from}>`,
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
              <a href="${config.frontendUrl}/profile" class="button">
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

/**
 * Email cuando se aprueba un salón
 */
export const enviarEmailAprobacionSalon = async ({ email, nombrePropietario, nombreSalon, salonId }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
        .success-icon { font-size: 48px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="success-icon">✅</div>
          <h1>¡Felicitaciones!</h1>
        </div>
        <div class="content">
          <p>Hola <strong>${nombrePropietario}</strong>,</p>
          
          <p>Tenemos excelentes noticias para ti. Tu salón <strong>"${nombreSalon}"</strong> ha sido <strong>aprobado</strong> por nuestro equipo de administración.</p>
          
          <p>Esto significa que:</p>
          <ul>
            <li>✅ Tu salón ya está visible para todos los usuarios de la plataforma</li>
            <li>✅ Puedes comenzar a recibir reservas</li>
            <li>✅ Los clientes pueden ver todas las fotos y detalles que cargaste</li>
          </ul>
          
          <p>Te recomendamos:</p>
          <ul>
            <li>Verificar que toda la información esté actualizada</li>
            <li>Configurar tus horarios de disponibilidad</li>
            <li>Responder rápidamente a las consultas de los clientes</li>
          </ul>
          
          <div style="text-align: center;">
            <a href="${config.frontendUrl}/owner/salones/${salonId}" class="button">
              Ver mi salón
            </a>
          </div>
          
          <p style="margin-top: 30px;">Si tienes alguna pregunta, no dudes en contactarnos.</p>
          
          <p>¡Mucha suerte con tu negocio!</p>
          
          <p>Saludos,<br><strong>Equipo de Administración</strong></p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"${config.email.fromName}" <${config.email.from}>`,
    to: email,
    subject: `✅ ¡Tu salón "${nombreSalon}" ha sido aprobado!`,
    html: htmlContent
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de aprobación enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email de aprobación:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Email cuando se rechaza un salón
 */
export const enviarEmailRechazoSalon = async ({ email, nombrePropietario, nombreSalon, motivo }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .alert-box { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>❌ Solicitud No Aprobada</h1>
        </div>
        <div class="content">
          <p>Hola <strong>${nombrePropietario}</strong>,</p>
          
          <p>Lamentamos informarte que tu salón <strong>"${nombreSalon}"</strong> no ha sido aprobado en esta ocasión.</p>
          
          <div class="alert-box">
            <strong>Motivo del rechazo:</strong>
            <p>${motivo}</p>
          </div>
          
          <p><strong>¿Qué puedes hacer ahora?</strong></p>
          <ul>
            <li>Revisar el motivo del rechazo detalladamente</li>
            <li>Puedes crear una nueva solicitud con los ajustes necesarios</li>
            <li>Contactarnos si tienes dudas sobre los requisitos</li>
          </ul>
          
          <div style="text-align: center;">
            <a href="${config.frontendUrl}/owner/salones" class="button">
              Ir a mis salones
            </a>
          </div>
          
          <p style="margin-top: 30px;">Si necesitas ayuda o tienes alguna consulta, estamos aquí para ayudarte.</p>
          
          <p>Saludos,<br><strong>Equipo de Administración</strong></p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"${config.email.fromName}" <${config.email.from}>`,
    to: email,
    subject: `Actualización sobre tu solicitud: "${nombreSalon}"`,
    html: htmlContent
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de rechazo enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email de rechazo:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Email cuando se solicitan cambios
 */
/**
 * Email cuando se solicitan cambios
 */
export const enviarEmailCambiosRequeridos = async ({ email, nombrePropietario, nombreSalon, cambiosRequeridos, salonId }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .warning-box { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
        .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚠️ Cambios Requeridos</h1>
        </div>
        <div class="content">
          <p>Hola <strong>${nombrePropietario}</strong>,</p>
          
          <p>Hemos revisado tu solicitud para el salón <strong>"${nombreSalon}"</strong> y necesitamos que realices algunos ajustes antes de poder aprobarlo.</p>
          
          <div class="warning-box">
            <strong>Cambios necesarios:</strong>
            <p>${cambiosRequeridos}</p>
          </div>
          
          <p><strong>Pasos a seguir:</strong></p>
          <ol>
            <li>Revisa cuidadosamente los cambios solicitados</li>
            <li>Accede a la edición de tu salón</li>
            <li>Realiza las modificaciones necesarias</li>
            <li>Guarda los cambios para que volvamos a revisar tu solicitud</li>
          </ol>
          
          <div style="text-align: center;">
            <a href="${config.frontendUrl}/owner/salones/${salonId}/editar" class="button">
              Editar mi salón
            </a>
          </div>
          
          <p style="margin-top: 30px;"><strong>Importante:</strong> Una vez que hagas los cambios, nuestro equipo revisará nuevamente tu solicitud lo antes posible.</p>
          
          <p>Si tienes dudas sobre los cambios requeridos, no dudes en contactarnos.</p>
          
          <p>Saludos,<br><strong>Equipo de Administración</strong></p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"${config.email.fromName}" <${config.email.from}>`,
    to: email,
    subject: `⚠️ Se requieren cambios en tu salón "${nombreSalon}"`,
    html: htmlContent
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de cambios requeridos enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email de cambios requeridos:', error);
    return { success: false, error: error.message };
  }
};

export const enviarEmailNuevaSolicitud = async ({ emailsAdmins, nombreSalon, nombrePropietario, salonId }) => {
  const asunto = '🆕 Nueva solicitud de salón pendiente de aprobación';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🆕 Nueva Solicitud de Salón</h1>
        </div>
        <div class="content">
          <p>Hola Administrador,</p>
          <p>Se ha recibido una nueva solicitud de publicación de salón que requiere tu revisión:</p>
          
          <div class="info-box">
            <h3 style="margin-top: 0; color: #667eea;">📋 Detalles de la solicitud</h3>
            <p><strong>Salón:</strong> ${nombreSalon}</p>
            <p><strong>Propietario:</strong> ${nombrePropietario}</p>
            <p><strong>ID de solicitud:</strong> #${salonId}</p>
          </div>
          
          <p>Por favor, revisa la solicitud y toma una decisión:</p>
          <ul>
            <li>✅ Aprobar el salón</li>
            <li>📝 Solicitar cambios al propietario</li>
            <li>❌ Rechazar la publicación</li>
          </ul>
          
          <center>
            <a href="${FRONTEND_URL}/admin/solicitudes" class="button">
              Ver Solicitud en el Dashboard
            </a>
          </center>
        </div>
        <div class="footer">
          <p>Este es un email automático del sistema de gestión de salones.</p>
          <p>Por favor no respondas a este correo.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    // Enviar a todos los admins
    for (const email of emailsAdmins) {
      await transporter.sendMail({
        from: `"${EMAIL_CONFIG.fromName}" <${EMAIL_CONFIG.from}>`,
        to: email,
        subject: asunto,
        html: html
      });
    }
    console.log(`✅ Emails de nueva solicitud enviados a ${emailsAdmins.length} administradores`);
  } catch (error) {
    console.error('❌ Error al enviar emails a administradores:', error);
    throw error;
  }
};



/**
 * Enviar email de advertencia por reporte
 */
export const enviarEmailAdvertencia = async ({ email, nombreUsuario, motivo, detalles }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .warning-box { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚠️ Advertencia de Comportamiento</h1>
        </div>
        <div class="content">
          <p>Hola <strong>${nombreUsuario}</strong>,</p>
          
          <p>Te contactamos porque hemos recibido reportes sobre tu actividad reciente en la plataforma.</p>
          
          <div class="warning-box">
            <strong>Motivo:</strong> ${motivo}<br>
            <strong>Detalles:</strong> <p>${detalles || 'Comportamiento inapropiado en chats.'}</p>
          </div>
          
          <p>Por favor, revisa nuestras normas de comunidad. Continuar con este comportamiento podría resultar en la suspensión de tu cuenta.</p>
          
          <p>Si crees que esto es un error, por favor contáctanos.</p>
          
          <p>Saludos,<br><strong>Equipo de Moderación</strong></p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"${config.email.fromName}" <${config.email.from}>`,
    to: email,
    subject: `⚠️ Advertencia: ${motivo}`,
    html: htmlContent
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de advertencia enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email de advertencia:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Enviar email de suspensión de cuenta
 */
export const enviarEmailSuspension = async ({ email, nombreUsuario, motivo, tipo, duracion }) => {
  const isPermanent = tipo === 'permanente';
  const titulo = isPermanent ? '⛔ Cuenta Suspendida Permanentemente' : '⏸️ Cuenta Suspendida Temporalmente';
  const color = isPermanent ? '#ef4444' : '#f59e0b';

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, ${color} 0%, ${isPermanent ? '#b91c1c' : '#d97706'} 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .alert-box { background: ${isPermanent ? '#fef2f2' : '#fffbeb'}; border-left: 4px solid ${color}; padding: 15px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${titulo}</h1>
        </div>
        <div class="content">
          <p>Hola <strong>${nombreUsuario}</strong>,</p>
          
          <p>Tu cuenta ha sido suspendida debido a violaciones repetidas o graves de nuestras normas.</p>
          
          <div class="alert-box">
            <strong>Motivo:</strong> ${motivo}<br>
            ${!isPermanent ? `<strong>Duración:</strong> ${duracion || '7 días'}` : ''}
          </div>
          
          <p>Si consideras que esta decisión es injusta, puedes apelar respondiendo a este correo.</p>
          
          <p>Saludos,<br><strong>Equipo de Seguridad</strong></p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"${config.email.fromName}" <${config.email.from}>`,
    to: email,
    subject: `${titulo}`,
    html: htmlContent
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de suspensión enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email de suspensión:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Enviar email de resolución de reporte (al reportante)
 */
export const enviarEmailResolucionReporte = async ({ email, nombreUsuario, reporteId, resolucion }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: #ecfdf5; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Reporte Resuelto</h1>
        </div>
        <div class="content">
          <p>Hola <strong>${nombreUsuario}</strong>,</p>
          
          <p>Te informamos que hemos revisado tu reporte #${reporteId}.</p>
          
          <div class="info-box">
            <strong>Resolución:</strong>
            <p>${resolucion}</p>
          </div>
          
          <p>Gracias por ayudarnos a mantener segura nuestra comunidad.</p>
          
          <p>Saludos,<br><strong>Equipo de Moderación</strong></p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"${config.email.fromName}" <${config.email.from}>`,
    to: email,
    subject: `Actualización sobre tu reporte #${reporteId}`,
    html: htmlContent
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de resolución enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email de resolución:', error);
    return { success: false, error: error.message };
  }
};

// Export default con TODAS las funciones
export default {
  enviarEmailNuevaReserva,
  enviarEmailConfirmacionCliente,
  enviarEmailComprobanteReserva,
  enviarEmailAprobacionSalon,
  enviarEmailRechazoSalon,
  enviarEmailCambiosRequeridos,
  enviarEmailNuevaSolicitud,
  enviarEmailAdvertencia,
  enviarEmailSuspension,
  enviarEmailResolucionReporte
};