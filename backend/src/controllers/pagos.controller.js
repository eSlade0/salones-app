import mercadopagoService from '../services/mercadopago.service.js';
import { pool } from '../db.js';

/**
 * Crear preferencia de pago para una reserva
 */
/**
 * Crear preferencia de pago para una reserva
 */
export const crearPreferenciaPago = async (req, res) => {
  try {
    const { reservaId, tipoPago } = req.body;
    const usuarioId = req.user.id;

    const reservaQuery = `
      SELECT 
        r.*,
        s.nombre as salon_nombre,
        u.email as cliente_email,
        u.nombre || ' ' || u.apellido as cliente_nombre
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      INNER JOIN usuarios u ON r.usuario_id = u.usuario_id
      WHERE r.id = $1 AND r.usuario_id = $2
    `;

    const reservaResult = await pool.query(reservaQuery, [reservaId, usuarioId]);

    if (reservaResult.rows.length === 0) {
      return res.status(404).json({ 
        error: 'Reserva no encontrada o no tienes permisos' 
      });
    }

    const reserva = reservaResult.rows[0];

    // 🔹 CAMBIO: Solo puede pagar si está en 'pendiente_pago' (propietario ya confirmó)
    const estadosPermitidosPago = ['pendiente_pago', 'sena_pagada'];
    if (!estadosPermitidosPago.includes(reserva.estado)) {
      return res.status(400).json({ 
        error: `No puedes pagar esta reserva. Estado actual: ${reserva.estado}. El propietario debe confirmar primero.`,
        estadoActual: reserva.estado
      });
    }

    // Verificar opciones de pago según fecha
    const opcionesPago = mercadopagoService.calcularOpcionesPago(reserva.fecha_evento);

    // Validar tipo de pago
    if (opcionesPago.requierePagoCompleto && tipoPago === 'seña') {
      return res.status(400).json({
        error: 'Para reservas con menos de 10 días de anticipación se requiere pago completo',
        opcionesPago
      });
    }

    // Validar pago de restante
    if (tipoPago === 'restante' && reserva.estado !== 'sena_pagada') {
      return res.status(400).json({ 
        error: 'Solo puedes pagar el restante si ya pagaste la seña' 
      });
    }

    const preferenceData = {
      reservaId: reserva.id,
      salonNombre: reserva.salon_nombre,
      fechaEvento: reserva.fecha_evento,
      precioTotal: reserva.precio_total,
      montoSeña: reserva.monto_sena,
      porcentajeSeña: reserva.porcentaje_sena,
      tipoPago,
      clienteEmail: reserva.cliente_email,
      clienteNombre: reserva.cliente_nombre
    };

    const preference = await mercadopagoService.crearPreferenciaPago(preferenceData);

    await pool.query(
      `UPDATE reservas 
       SET external_payment_id = $1, updated_at = NOW() 
       WHERE id = $2`,
      [preference.preferenceId, reservaId]
    );

    res.json({
      preferenceId: preference.preferenceId,
      initPoint: process.env.NODE_ENV === 'production' 
        ? preference.initPoint 
        : preference.sandboxInitPoint,
      opcionesPago,
      monto: tipoPago === 'seña' ? reserva.monto_sena : 
             tipoPago === 'restante' ? (reserva.precio_total - reserva.monto_pagado) :
             reserva.precio_total
    });

  } catch (error) {
    console.error('Error en crearPreferenciaPago:', error);
    res.status(500).json({ 
      error: 'Error al crear preferencia de pago',
      details: error.message 
    });
  }
};

/**
 * Webhook para recibir notificaciones de Mercado Pago
 */
export const webhookMercadoPago = async (req, res) => {
  try {
    const { type, data } = req.body;

    console.log('📨 Webhook recibido:', type, data);

    // Mercado Pago envía el ID del pago en data.id
    if (type === 'payment') {
      const paymentId = data.id;

      // Obtener información del pago
      const pagoInfo = await mercadopagoService.obtenerInfoPago(paymentId);

      console.log('💰 Info del pago:', {
        id: pagoInfo.id,
        status: pagoInfo.status,
        external_reference: pagoInfo.external_reference
      });

      // Extraer reservaId y tipoPago del external_reference
      // Formato: "reserva_123_seña" o "reserva_123_total"
      const externalRef = pagoInfo.external_reference;
      const [, reservaIdStr, tipoPago] = externalRef.split('_');
      const reservaId = parseInt(reservaIdStr);

      // Registrar el pago en BD
      await mercadopagoService.registrarPago({
        reservaId,
        mercadopagoId: pagoInfo.id.toString(),
        estado: pagoInfo.status,
        monto: pagoInfo.transaction_amount,
        tipoPago,
        metodoPago: pagoInfo.payment_method_id,
        detalles: {
          payment_type: pagoInfo.payment_type_id,
          status_detail: pagoInfo.status_detail,
          date_approved: pagoInfo.date_approved
        }
      });

      // Actualizar estado de la reserva
      await mercadopagoService.actualizarEstadoReservaPorPago(
        reservaId,
        tipoPago,
        pagoInfo.status
      );

      // TODO: Enviar email de confirmación de pago

      res.status(200).send('OK');
    } else {
      res.status(200).send('OK');
    }

  } catch (error) {
    console.error('❌ Error en webhook:', error);
    res.status(500).send('Error');
  }
};

/**
 * Obtener opciones de pago para una reserva
 */
export const obtenerOpcionesPago = async (req, res) => {
  try {
    const { reservaId } = req.params;
    const usuarioId = req.user.id;

    const reservaQuery = `
      SELECT fecha_evento, estado, precio_total, monto_sena, monto_pagado
      FROM reservas
      WHERE id = $1 AND usuario_id = $2
    `;

    const result = await pool.query(reservaQuery, [reservaId, usuarioId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    const reserva = result.rows[0];
    const opciones = mercadopagoService.calcularOpcionesPago(reserva.fecha_evento);

    res.json({
      ...opciones,
      estadoReserva: reserva.estado,
      precioTotal: parseFloat(reserva.precio_total),
      montoSeña: parseFloat(reserva.monto_sena),
      montoPagado: parseFloat(reserva.monto_pagado || 0),
      montoRestante: parseFloat(reserva.precio_total) - parseFloat(reserva.monto_pagado || 0),
      puedeSeñar: opciones.permiteSeña && reserva.estado === 'pendiente_pago',
      debeTotal: opciones.requierePagoCompleto || reserva.estado === 'sena_pagada'
    });

  } catch (error) {
    console.error('Error en obtenerOpcionesPago:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obtener historial de pagos de una reserva
 */
export const obtenerPagosReserva = async (req, res) => {
  try {
    const { reservaId } = req.params;
    const usuarioId = req.user.id;

    // Verificar permisos
    const verificarQuery = `
      SELECT r.id FROM reservas r
      WHERE r.id = $1 AND (r.usuario_id = $2 OR EXISTS (
        SELECT 1 FROM salones s WHERE s.id = r.salon_id AND s.usuario_id = $2
      ))
    `;

    const verificar = await pool.query(verificarQuery, [reservaId, usuarioId]);

    if (verificar.rows.length === 0) {
      return res.status(403).json({ error: 'No tienes permisos para ver estos pagos' });
    }

    // Obtener pagos
    const pagosQuery = `
      SELECT *
      FROM pagos
      WHERE reserva_id = $1
      ORDER BY fecha_pago DESC
    `;

    const result = await pool.query(pagosQuery, [reservaId]);

    res.json(result.rows);

  } catch (error) {
    console.error('Error en obtenerPagosReserva:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Verificar pagos expirados (ejecutar con cron job)
 */
export const verificarPagosExpirados = async (req, res) => {
  try {
    // Esta ruta debe estar protegida con un token de autorización
    const authToken = req.headers['x-cron-token'];
    
    if (authToken !== process.env.CRON_SECRET_TOKEN) {
      return res.status(401).json({ error: 'No autorizado' });
    }

    const expiradas = await mercadopagoService.verificarPagosExpirados();

    res.json({
      message: 'Verificación completada',
      reservasExpiradas: expiradas.length,
      reservas: expiradas
    });

  } catch (error) {
    console.error('Error en verificarPagosExpirados:', error);
    res.status(500).json({ error: error.message });
  }
};