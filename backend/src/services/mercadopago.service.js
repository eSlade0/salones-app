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

/**
 * Calcular si una reserva puede pagar con seña o debe pagar total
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
      tipoPago, // 'seña' o 'total'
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
        success: `${process.env.FRONTEND_URL}/pago-exitoso?reserva=${reservaId}`,
        failure: `${process.env.FRONTEND_URL}/pago-fallido?reserva=${reservaId}`,
        pending: `${process.env.FRONTEND_URL}/pago-pendiente?reserva=${reservaId}`
      },
      auto_return: 'approved',
      external_reference: `reserva_${reservaId}_${tipoPago}`,
      notification_url: `${process.env.BACKEND_URL || 'http://localhost:4000'}/api/pagos/webhook`,
      statement_descriptor: 'EVENTUM RESERVA',
      expires: true,
      expiration_date_from: new Date().toISOString(),
      expiration_date_to: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 horas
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
 * Actualizar estado de reserva según el pago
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
      nuevoEstado = 'pagada';
      updateFields.push(`monto_pagado = precio_total`);
    } else if (tipoPago === 'restante') {
      nuevoEstado = 'pagada';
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
 * Verificar pagos expirados (seña sin completar en 3 días)
 */
export const verificarPagosExpirados = async () => {
  const query = `
    UPDATE reservas
    SET estado = 'expirada',
        updated_at = NOW()
    WHERE estado = 'sena_pagada'
      AND fecha_limite_pago_completo < NOW()
    RETURNING id, codigo_reserva
  `;

  try {
    const result = await pool.query(query);
    
    if (result.rows.length > 0) {
      console.log(`⚠️ ${result.rows.length} reserva(s) expirada(s):`, 
        result.rows.map(r => r.codigo_reserva).join(', '));
    }
    
    return result.rows;
  } catch (error) {
    console.error('Error al verificar pagos expirados:', error);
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
  verificarPagosExpirados,
  calcularMontoRestante
};