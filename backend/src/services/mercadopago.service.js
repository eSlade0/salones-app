import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';
import { pool } from '../db.js';

// Configurar Mercado Pago
const client = new MercadoPagoConfig({
  accessToken: process.env.NODE_ENV === 'production' 
    ? process.env.MP_ACCESS_TOKEN_PROD 
    : process.env.MP_ACCESS_TOKEN_TEST,
});

const preference = new Preference(client);
const payment = new Payment(client);
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
const backendUrl = process.env.BACKEND_URL || 'http://localhost:4000';

/**
 * 🔹 ACTUALIZADO: Calcular si una reserva puede pagar con seña o debe pagar total
 * Basado en días hasta el evento
 */
export const calcularOpcionesPago = (fechaEvento) => {
  const hoy = new Date();
  const fecha = new Date(fechaEvento);
  const diasDiferencia = Math.ceil((fecha - hoy) / (1000 * 60 * 60 * 24));
  
  return {
    diasHastaEvento: diasDiferencia,
    permiteSeña: diasDiferencia > 10,
    requierePagoCompleto: diasDiferencia <= 10
  };
};

/**
 * Crear preferencia de pago en Mercado Pago
 */
export const crearPreferenciaPago = async (reservaData) => {
  try {
    const {
      reservaId,
      salonNombre,
      fechaEvento,
      precioTotal,
      montoSeña,
      porcentajeSeña,
      tipoPago,
      clienteEmail,
      clienteNombre
    } = reservaData;

    const monto = tipoPago === 'seña' ? montoSeña : precioTotal;
    const descripcion = tipoPago === 'seña' 
      ? `Seña (${porcentajeSeña}%) - ${salonNombre}`
      : `Pago Total - ${salonNombre}`;

    const body = {
      items: [
        {
          id: `reserva_${reservaId}`,
          title: descripcion,
          description: `Reserva para ${new Date(fechaEvento).toLocaleDateString('es-AR')}`,
          quantity: 1,
          unit_price: parseFloat(monto),
          currency_id: 'ARS'
        }
      ],
      payer: {
        email: clienteEmail,
        name: clienteNombre
      },
      back_urls: {
        success: `${frontendUrl}/pago-exitoso?reserva=${reservaId}`,
        failure: `${frontendUrl}/pago-fallido?reserva=${reservaId}`,
        pending: `${frontendUrl}/pago-pendiente?reserva=${reservaId}`
      },
      external_reference: `reserva_${reservaId}_${tipoPago}`,
      notification_url: `${backendUrl}/api/pagos/webhook`
    };

    const result = await preference.create({ body });
    
    console.log('✅ Preferencia creada:', result.id);
    
    return {
      preferenceId: result.id,
      initPoint: result.init_point,
      sandboxInitPoint: result.sandbox_init_point
    };
  } catch (error) {
    console.error('❌ Error al crear preferencia:', error);
    throw error;
  }
};

/**
 * Registrar pago en la base de datos
 */
export const registrarPago = async (pagoData) => {
  const {
    reservaId,
    mercadopagoId,
    estado,
    monto,
    tipoPago,
    metodoPago,
    detalles
  } = pagoData;

  const query = `
    INSERT INTO pagos (
      reserva_id,
      mercadopago_id,
      estado,
      monto,
      tipo_pago,
      metodo_pago,
      detalles,
      fecha_pago
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
    RETURNING *
  `;

  try {
    const result = await pool.query(query, [
      reservaId,
      mercadopagoId,
      estado,
      parseFloat(monto),
      tipoPago,
      metodoPago,
      detalles ? JSON.stringify(detalles) : null
    ]);

    return result.rows[0];
  } catch (error) {
    console.error('Error al registrar pago:', error);
    throw error;
  }
};

/**
 * 🔹 ACTUALIZADO: Actualizar estado de reserva según el pago
 * Ahora solo puede pagarse si el propietario ya confirmó
 */
export const actualizarEstadoReservaPorPago = async (reservaId, tipoPago, estadoPago) => {
  let nuevoEstado;
  let updateFields = [];
  let values = [];
  let paramIndex = 1;

  // Determinar nuevo estado según tipo de pago
  if (estadoPago === 'approved') {
    if (tipoPago === 'seña') {
      nuevoEstado = 'sena_pagada';
      // Calcular fecha límite para pago completo (3 días)
      updateFields.push(`fecha_limite_pago_completo = NOW() + INTERVAL '3 days'`);
      updateFields.push(`monto_pagado = monto_sena`);
    } else if (tipoPago === 'total') {
      // 🔹 CAMBIO: Cuando pagan total, la reserva se confirma automáticamente
      nuevoEstado = 'confirmada';
      updateFields.push(`monto_pagado = precio_total`);
    } else if (tipoPago === 'restante') {
      // 🔹 CAMBIO: Cuando completan el pago de seña, la reserva se confirma
      nuevoEstado = 'confirmada';
      updateFields.push(`monto_pagado = precio_total`);
    }
  } else if (estadoPago === 'pending') {
    nuevoEstado = 'pendiente_pago';
  } else {
    nuevoEstado = 'pago_fallido';
  }

  updateFields.push(`estado = $${paramIndex++}`);
  values.push(nuevoEstado);

  updateFields.push(`updated_at = NOW()`);

  const query = `
    UPDATE reservas 
    SET ${updateFields.join(', ')}
    WHERE id = $${paramIndex}
    RETURNING *
  `;

  values.push(reservaId);

  try {
    const result = await pool.query(query, values);
    console.log(`✅ Reserva ${reservaId} actualizada a estado: ${nuevoEstado}`);
    return result.rows[0];
  } catch (error) {
    console.error('Error al actualizar estado de reserva:', error);
    throw error;
  }
};

/**
 * Obtener información de un pago desde Mercado Pago
 */
export const obtenerInfoPago = async (paymentId) => {
  try {
    const result = await payment.get({ id: paymentId });
    return result;
  } catch (error) {
    console.error('Error al obtener info de pago:', error);
    throw error;
  }
};

/**
 * 🔹 NUEVO: Verificar reservas que quedaron pendientes de confirmación más de X días
 * y devolver al estado anterior o expirar
 */
export const verificarReservasPendientesConfirmacion = async (diasLimite = 7) => {
  const query = `
    UPDATE reservas
    SET estado = 'expirada',
        updated_at = NOW()
    WHERE estado = 'pendiente_confirmacion'
      AND created_at < NOW() - INTERVAL '${diasLimite} days'
    RETURNING id, codigo_reserva
  `;

  try {
    const result = await pool.query(query);
    
    if (result.rows.length > 0) {
      console.log(`⚠️ ${result.rows.length} reserva(s) pendiente(s) expirada(s):`, 
        result.rows.map(r => r.codigo_reserva).join(', '));
    }
    
    return result.rows;
  } catch (error) {
    console.error('Error al verificar reservas pendientes:', error);
    throw error;
  }
};

/**
 * 🔹 ACTUALIZADO: Verificar pagos de seña expirados (3 días sin completar)
 */
export const verificarPagosSeñaExpirados = async () => {
  const query = `
    UPDATE reservas
    SET estado = 'pendiente_confirmacion',
        updated_at = NOW()
    WHERE estado = 'sena_pagada'
      AND fecha_limite_pago_completo < NOW()
    RETURNING id, codigo_reserva
  `;

  try {
    const result = await pool.query(query);
    
    if (result.rows.length > 0) {
      console.log(`⚠️ ${result.rows.length} seña(s) expirada(s):`, 
        result.rows.map(r => r.codigo_reserva).join(', '));
    }
    
    return result.rows;
  } catch (error) {
    console.error('Error al verificar seña expirada:', error);
    throw error;
  }
};

/**
 * Calcular monto restante a pagar
 */
export const calcularMontoRestante = async (reservaId) => {
  const query = `
    SELECT 
      precio_total,
      monto_sena,
      monto_pagado,
      (precio_total - monto_pagado) as monto_restante
    FROM reservas
    WHERE id = $1
  `;

  try {
    const result = await pool.query(query, [reservaId]);
    return result.rows[0];
  } catch (error) {
    console.error('Error al calcular monto restante:', error);
    throw error;
  }
};

export default {
  calcularOpcionesPago,
  crearPreferenciaPago,
  registrarPago,
  actualizarEstadoReservaPorPago,
  obtenerInfoPago,
  verificarReservasPendientesConfirmacion,
  verificarPagosSeñaExpirados,
  calcularMontoRestante
};