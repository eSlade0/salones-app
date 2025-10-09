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
                <span class="label">Fecha:</span> ${new Date(fecha).toLocaleDateString('es-AR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
              <div class="info-row">
                <span class="label">Horario:</span> ${horario}
              </div>
              <div class="info-row">
                <span class="label">Cantidad de personas:</span> ${cantidadPersonas}
              </div>
              <div class="info-row">
                <span class="label">Precio total:</span> $${precioTotal.toLocaleString('es-AR')}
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
    // No lanzar error para que no afecte la creación de la reserva
    return { success: false, error: error.message };
  }
};

/**
 * Enviar email de confirmación de reserva al cliente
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

  const mailOptions = {
    from: `"Eventum - Sistema de Reservas" <${process.env.EMAIL_USER}>`,
    to: clienteEmail,
    subject: `✅ Reserva Confirmada - ${salonNombre}`,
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
                <span class="label">Fecha:</span> ${new Date(fecha).toLocaleDateString('es-AR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
              <div class="info-row">
                <span class="label">Horario:</span> ${horario}
              </div>
              <div class="info-row">
                <span class="label">Cantidad de personas:</span> ${cantidadPersonas}
              </div>
              <div class="info-row">
                <span class="label">Precio total:</span> $${precioTotal.toLocaleString('es-AR')}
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

export default {
  enviarEmailNuevaReserva,
  enviarEmailConfirmacionCliente,
};