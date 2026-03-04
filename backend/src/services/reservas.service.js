import { pool } from '../db.js';
import { enviarEmailNuevaReserva, enviarEmailConfirmacionCliente, enviarEmailComprobanteReserva } from './email.service.js';
import { generarComprobantePDF } from './pdf.service.js';

export const reservasService = {
  // ... (mantener todas las funciones anteriores)

  // Obtener reservas del propietario (por sus salones)
  getReservasByPropietario: async (propietarioId) => {
    const query = `
      SELECT 
        r.id,
        r.salon_id,
        r.usuario_id,
        r.fecha_evento,
        r.hora_inicio,
        r.hora_fin,
        r.estado,
        r.estado_pago,
        r.precio_total,
        r.tipo_cliente,
        r.horas_extension,
        r.precio_extension,
        r.turno_id,
        r.created_at,
        r.updated_at,
        s.nombre as salon_nombre,
        s.direccion as salon_direccion,
        s.capacidad as salon_capacidad,
        t.nombre as turno_nombre,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_nombre_manual
          ELSE COALESCE(u.nombre || ' ' || u.apellido, r.cliente_nombre_manual)
        END as cliente_nombre,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_email_manual
          ELSE COALESCE(u.email, r.cliente_email_manual)
        END as cliente_email,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_telefono_manual
          ELSE COALESCE(u.telefono, r.cliente_telefono_manual)
        END as cliente_telefono
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      LEFT JOIN usuarios u ON r.usuario_id = u.usuario_id
      LEFT JOIN turnos_salon t ON r.turno_id = t.id
      WHERE s.usuario_id = $1
      ORDER BY r.fecha_evento DESC, r.created_at DESC
    `;

    try {
      const result = await pool.query(query, [propietarioId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getReservasByPropietario:', error);
      throw error;
    }
  },

  // Obtener reserva por ID (verificando que pertenezca al propietario o al cliente)
  getReservaById: async (reservaId, userId) => {
    const query = `
      SELECT 
        r.id,
        r.salon_id,
        r.usuario_id,
        r.fecha_evento,
        r.hora_inicio,
        r.hora_fin,
        r.estado,
        r.estado_pago,
        r.precio_total,
        r.tipo_cliente,
        r.created_at,
        r.updated_at,
        s.nombre as salon_nombre,
        s.direccion as salon_direccion,
        s.capacidad as salon_capacidad,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_nombre_manual
          ELSE COALESCE(u.nombre || ' ' || u.apellido, r.cliente_nombre_manual)
        END as cliente_nombre,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_email_manual
          ELSE COALESCE(u.email, r.cliente_email_manual)
        END as cliente_email,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_telefono_manual
          ELSE COALESCE(u.telefono, r.cliente_telefono_manual)
        END as cliente_telefono
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      LEFT JOIN usuarios u ON r.usuario_id = u.usuario_id
      WHERE r.id = $1 AND (s.usuario_id = $2 OR r.usuario_id = $2)
    `;

    try {
      const result = await pool.query(query, [reservaId, userId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error en getReservaById:', error);
      throw error;
    }
  },

  // 🔹 ACTUALIZADO: Actualizar estado de reserva con generación de PDF
  updateEstadoReserva: async (reservaId, nuevoEstado, propietarioId) => {
    const verificarQuery = `
      SELECT r.id 
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE r.id = $1 AND s.usuario_id = $2
    `;

    const verificarResult = await pool.query(verificarQuery, [reservaId, propietarioId]);

    if (verificarResult.rows.length === 0) {
      throw new Error('Reserva no encontrada o no tienes permisos');
    }

    // Actualizar fecha de confirmación si el estado es 'pendiente_pago' (aprobar) o 'confirmada'
    const updateQuery = nuevoEstado === 'pendiente_pago' || nuevoEstado === 'confirmada'
      ? `UPDATE reservas 
         SET estado = $1, fecha_confirmacion = NOW(), updated_at = NOW()
         WHERE id = $2
         RETURNING *`
      : `UPDATE reservas 
         SET estado = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING *`;

    try {
      const result = await pool.query(updateQuery, [nuevoEstado, reservaId]);
      const reservaActualizada = result.rows[0];

      // 🔹 Si la reserva fue confirmada (después del pago), generar PDF y enviar email
      if (nuevoEstado === 'confirmada') {
        try {
          // Obtener datos completos de la reserva para el PDF
          const datosCompletos = await reservasService.getDatosCompletosReserva(reservaId);

          if (datosCompletos) {
            // Generar el PDF
            console.log('📄 Generando comprobante PDF...');
            const pdfBuffer = await generarComprobantePDF(datosCompletos);

            // Enviar email con el PDF adjunto
            console.log('📧 Enviando email con comprobante...');
            await enviarEmailComprobanteReserva(datosCompletos, pdfBuffer);

            console.log('✅ Comprobante generado y enviado exitosamente');
          }
        } catch (pdfError) {
          // Log del error pero no fallar la actualización de estado
          console.error('⚠️ Error al generar/enviar comprobante PDF:', pdfError);
          console.log('⚠️ La reserva fue confirmada pero hubo un problema con el comprobante');
        }
      }

      return reservaActualizada;
    } catch (error) {
      console.error('Error en updateEstadoReserva:', error);
      throw error;
    }
  },

  // 🔹 NUEVO: Obtener datos completos de una reserva para el PDF
  getDatosCompletosReserva: async (reservaId) => {
    const query = `
    SELECT 
      r.*,
      s.nombre as salon_nombre,
      s.direccion as salon_direccion,
      s.provincia as salon_provincia,
      s.localidad as salon_localidad,
      s.departamento as salon_departamento,
      CASE 
        WHEN r.tipo_cliente = 'usuario_registrado' OR (r.tipo_cliente IS NULL AND r.usuario_id IS NOT NULL) THEN u.nombre || ' ' || u.apellido
        ELSE r.cliente_nombre_manual
      END as cliente_nombre,
      CASE 
        WHEN r.tipo_cliente = 'usuario_registrado' OR (r.tipo_cliente IS NULL AND r.usuario_id IS NOT NULL) THEN u.email
        ELSE r.cliente_email_manual
      END as cliente_email,
      CASE 
        WHEN r.tipo_cliente = 'usuario_registrado' OR (r.tipo_cliente IS NULL AND r.usuario_id IS NOT NULL) THEN u.telefono
        ELSE r.cliente_telefono_manual
      END as cliente_telefono,
      t.nombre as turno_nombre
    FROM reservas r
    INNER JOIN salones s ON r.salon_id = s.id
    LEFT JOIN usuarios u ON r.usuario_id = u.usuario_id
    LEFT JOIN turnos_salon t ON r.turno_id = t.id
    WHERE r.id = $1
  `;

    try {
      const result = await pool.query(query, [reservaId]);
      const datos = result.rows[0];

      // 🔹 IMPORTANTE: Mapear los campos para que coincidan con lo que espera el email
      if (datos) {
        // Obtener servicios adicionales
        const serviciosQuery = `
          SELECT s.nombre, rs.precio_unitario
          FROM reserva_servicios rs
          JOIN servicios s ON rs.servicio_id = s.id
          WHERE rs.reserva_id = $1
        `;
        const serviciosResult = await pool.query(serviciosQuery, [reservaId]);

        return {
          ...datos,
          serviciosAdicionales: serviciosResult.rows,
          // Asegurar que estos campos existan con los nombres correctos
          clienteEmail: datos.cliente_email,
          clienteNombre: datos.cliente_nombre,
          clienteTelefono: datos.cliente_telefono,
          salonNombre: datos.salon_nombre,
          salonDireccion: datos.salon_direccion,
          salonProvincia: datos.salon_provincia,
          salonLocalidad: datos.salon_localidad
        };
      }
      return null;
    } catch (error) {
      console.error('Error en getDatosCompletosReserva:', error);
      throw error;
    }
  },

  // Obtener estadísticas de reservas para el dashboard
  getEstadisticasReservas: async (propietarioId) => {
    const query = `
      SELECT 
        COUNT(*) as total_reservas,
        COUNT(CASE WHEN estado IN ('pendiente', 'pendiente_confirmacion', 'pendiente_pago') THEN 1 END) as pendientes,
        COUNT(CASE WHEN estado = 'confirmada' THEN 1 END) as confirmadas,
        COUNT(CASE WHEN estado = 'cancelada' THEN 1 END) as canceladas,
        COUNT(CASE WHEN estado = 'completada' THEN 1 END) as completadas,
        COALESCE(SUM(CASE WHEN estado IN ('confirmada', 'completada') THEN precio_total END), 0) as ingresos_totales,
        COALESCE(SUM(CASE WHEN estado IN ('confirmada', 'completada') 
                     AND DATE_TRUNC('month', fecha_evento) = DATE_TRUNC('month', CURRENT_DATE) 
                     THEN precio_total END), 0) as ingresos_mes_actual
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE s.usuario_id = $1
    `;

    try {
      const result = await pool.query(query, [propietarioId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error en getEstadisticasReservas:', error);
      throw error;
    }
  },

  // Obtener reservas próximas (siguientes 7 días)
  getReservasProximas: async (propietarioId, limite = 5, salonId = null) => {
    const query = `
      SELECT 
        r.id,
        r.fecha_evento,
        r.hora_inicio,
        r.hora_fin,
        r.estado,
        r.tipo_cliente,
        s.nombre as salon_nombre,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_nombre_manual
          ELSE COALESCE(u.nombre || ' ' || u.apellido, r.cliente_nombre_manual)
        END as cliente_nombre
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      LEFT JOIN usuarios u ON r.usuario_id = u.usuario_id
      WHERE s.usuario_id = $1 
        AND ($3::integer IS NULL OR s.id = $3) 
        AND r.fecha_evento >= CURRENT_DATE 
        AND r.fecha_evento <= CURRENT_DATE + INTERVAL '7 days'
        AND r.estado IN ('confirmada', 'pendiente', 'pendiente_confirmacion', 'pendiente_pago')
      ORDER BY r.fecha_evento ASC, r.hora_inicio ASC
      LIMIT $2
    `;

    try {
      const result = await pool.query(query, [propietarioId, limite, salonId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getReservasProximas:', error);
      throw error;
    }
  },

  // Verificar disponibilidad de un salón en una fecha y horario
  verificarDisponibilidad: async (salonId, fechaEvento, horaInicio, horaFin, reservaIdExcluir = null, turnoId = null) => {
    let query = `
      SELECT id FROM reservas 
      WHERE salon_id = $1 
        AND fecha_evento = $2 
        AND estado IN ('confirmada', 'pendiente', 'pendiente_confirmacion', 'pendiente_pago')
    `;

    const params = [salonId, fechaEvento];
    let paramCount = 3;

    if (turnoId) {
      query += ` AND turno_id = $${paramCount}`;
      params.push(turnoId);
      paramCount++;
    } else {
      query += ` AND (
        (hora_inicio < $${paramCount + 1} AND hora_fin > $${paramCount}) OR
        (hora_inicio < $${paramCount} AND hora_fin > $${paramCount}) OR
        (hora_inicio < $${paramCount + 1} AND hora_fin > $${paramCount + 1}) OR
        (hora_inicio >= $${paramCount} AND hora_fin <= $${paramCount + 1})
      )`;
      params.push(horaInicio, horaFin);
      paramCount += 2;
    }

    if (reservaIdExcluir) {
      query += ` AND id != $${paramCount}`;
      params.push(reservaIdExcluir);
    }

    try {
      const result = await pool.query(query, params);
      return result.rows.length === 0;
    } catch (error) {
      console.error('Error en verificarDisponibilidad:', error);
      throw error;
    }
  },

  // Crear nueva reserva con envío de emails
  createReserva: async (reservaData) => {
    const client = await pool.connect();

    const query = `
      INSERT INTO reservas (
        salon_id,
        usuario_id,
        turno_id,
        fecha_evento,
        hora_inicio,
        hora_fin,
        precio_total,
        horas_extension,
        precio_extension,
        estado,
        estado_pago
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING 
        id,
        salon_id,
        usuario_id,
        turno_id,
        fecha_evento,
        hora_inicio,
        hora_fin,
        precio_total,
        horas_extension,
        precio_extension,
        estado,
        estado_pago,
        created_at,
        updated_at
    `;

    const {
      salon_id,
      usuario_id,
      turno_id,
      fecha_evento,
      hora_inicio,
      hora_fin,
      precio_total,
      horas_extension,
      precio_extension,
      estado,
      estado_pago,
      mensaje,
      modo_reserva,
      servicios_adicionales // 🔹 Array de servicios seleccionados
    } = reservaData;

    try {
      await client.query('BEGIN');

      // Crear la reserva
      const result = await client.query(query, [
        salon_id,
        usuario_id,
        turno_id || null,
        fecha_evento,
        hora_inicio,
        hora_fin,
        parseFloat(precio_total),
        horas_extension || 0,
        precio_extension ? parseFloat(precio_extension) : 0,
        estado || 'pendiente',
        estado_pago || 'pendiente'
      ]);

      const nuevaReserva = result.rows[0];

      // 🔹 Insertar servicios adicionales
      if (servicios_adicionales && servicios_adicionales.length > 0) {
        for (const servicio of servicios_adicionales) {
          await client.query(
            'INSERT INTO reserva_servicios (reserva_id, servicio_id, precio_unitario) VALUES ($1, $2, $3)',
            [nuevaReserva.id, servicio.servicio_id, servicio.precio]
          );
        }
      }

      await client.query('COMMIT');

      // Obtener información para los emails (fuera de la transacción para no bloquear)
      const infoQuery = `
        SELECT 
          s.nombre as salon_nombre,
          s.usuario_id as propietario_id,
          u_prop.nombre as propietario_nombre,
          u_prop.email as propietario_email,
          u_cliente.nombre as cliente_nombre,
          u_cliente.email as cliente_email,
          u_cliente.telefono as cliente_telefono
        FROM salones s
        INNER JOIN usuarios u_prop ON s.usuario_id = u_prop.usuario_id
        INNER JOIN usuarios u_cliente ON $1 = u_cliente.usuario_id
        WHERE s.id = $2
      `;

      const infoResult = await pool.query(infoQuery, [usuario_id, salon_id]);

      if (infoResult.rows.length > 0) {
        const info = infoResult.rows[0];
        const horario = `${hora_inicio} - ${hora_fin}`;

        // Construir detalle de servicios para el email
        let detallesServicios = '';
        if (servicios_adicionales && servicios_adicionales.length > 0) {
          detallesServicios = '\nServicios adicionales: ' + servicios_adicionales.map(s => s.nombre).join(', ');
        }

        // Enviar email al propietario
        enviarEmailNuevaReserva({
          propietarioEmail: info.propietario_email,
          propietarioNombre: info.propietario_nombre,
          clienteNombre: info.cliente_nombre,
          clienteEmail: info.cliente_email,
          clienteTelefono: info.cliente_telefono || 'No proporcionado',
          salonNombre: info.salon_nombre,
          fecha: fecha_evento,
          horario: horario,
          cantidadPersonas: 0,
          precioTotal: parseFloat(precio_total),
          mensaje: (mensaje || '') + detallesServicios,
        }).catch(error => {
          console.error('Error al enviar email al propietario:', error);
        });

        // Enviar email al cliente
        enviarEmailConfirmacionCliente({
          clienteEmail: info.cliente_email,
          clienteNombre: info.cliente_nombre,
          salonNombre: info.salon_nombre,
          fecha: fecha_evento,
          horario: horario,
          cantidadPersonas: 0,
          precioTotal: parseFloat(precio_total),
        }).catch(error => {
          console.error('Error al enviar email al cliente:', error);
        });

        console.log('✅ Reserva creada y emails enviados');
      }

      return { ...nuevaReserva, servicios_adicionales };
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error en createReserva:', error);
      throw error;
    } finally {
      client.release();
    }
  },

  // Obtener reservas de un cliente
  getReservasByCliente: async (clienteId) => {
    const query = `
      SELECT 
        r.id,
        r.salon_id,
        r.usuario_id,
        r.fecha_evento,
        r.hora_inicio,
        r.hora_fin,
        r.estado,
        r.precio_total,
        r.created_at,
        r.updated_at,
        s.nombre as salon_nombre,
        s.direccion as salon_direccion,
        s.provincia,
        s.departamento,
        s.localidad,
        (
          SELECT url 
          FROM salon_fotos 
          WHERE salon_id = s.id AND es_principal = true 
          LIMIT 1
        ) as imagen_principal
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE r.usuario_id = $1
      ORDER BY r.fecha_evento DESC, r.created_at DESC
    `;

    try {
      const result = await pool.query(query, [clienteId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getReservasByCliente:', error);
      throw error;
    }
  },

  // ... (mantener el resto de las funciones: getDisponibilidadDia, getFechasOcupadas, getReservasSalonMes)

  getDisponibilidadDia: async (salonId, fecha) => {
    const query = `
      SELECT 
        hora_inicio,
        hora_fin,
        estado
      FROM reservas
      WHERE salon_id = $1 
        AND fecha_evento = $2 
        AND estado IN ('confirmada', 'pendiente', 'pendiente_confirmacion', 'pendiente_pago')
      ORDER BY hora_inicio ASC
    `;

    try {
      const result = await pool.query(query, [salonId, fecha]);

      const horariosOcupados = result.rows;
      const horariosDisponibles = [];

      for (let hora = 8; hora <= 22; hora++) {
        const horaStr = hora.toString().padStart(2, '0') + ':00';
        const horaFinStr = (hora + 1).toString().padStart(2, '0') + ':00';

        const ocupado = horariosOcupados.some(reserva => {
          const inicioReserva = reserva.hora_inicio;
          const finReserva = reserva.hora_fin;

          return (horaStr < finReserva && horaFinStr > inicioReserva);
        });

        if (!ocupado) {
          horariosDisponibles.push({
            inicio: horaStr,
            fin: horaFinStr,
            disponible: true
          });
        }
      }

      return {
        fecha,
        horariosOcupados,
        horariosDisponibles
      };
    } catch (error) {
      console.error('Error en getDisponibilidadDia:', error);
      throw error;
    }
  },

  getFechasOcupadas: async (salonId, fechaInicio, fechaFin) => {
    const query = `
      SELECT DISTINCT fecha_evento
      FROM reservas
      WHERE salon_id = $1 
        AND fecha_evento BETWEEN $2 AND $3
        AND estado IN ('confirmada', 'pendiente', 'pendiente_confirmacion', 'pendiente_pago')
      
      UNION
      
      SELECT DISTINCT fecha
      FROM salon_dias_bloqueados
      WHERE salon_id = $1 
        AND fecha BETWEEN $2 AND $3
      
      ORDER BY fecha_evento ASC
    `;

    try {
      const result = await pool.query(query, [salonId, fechaInicio, fechaFin]);
      return result.rows.map(row => row.fecha_evento);
    } catch (error) {
      console.error('Error en getFechasOcupadas:', error);
      throw error;
    }
  },

  getReservasSalonMes: async (salonId, año, mes, propietarioId) => {
    const verificarQuery = `
      SELECT id FROM salones WHERE id = $1 AND usuario_id = $2
    `;

    const verificarResult = await pool.query(verificarQuery, [salonId, propietarioId]);

    if (verificarResult.rows.length === 0) {
      throw new Error('Salón no encontrado o no tienes permisos');
    }

    const query = `
      SELECT 
        r.id,
        r.fecha_evento,
        r.hora_inicio,
        r.hora_fin,
        r.estado,
        r.precio_total,
        r.tipo_cliente,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_nombre_manual
          ELSE COALESCE(u.nombre || ' ' || u.apellido, r.cliente_nombre_manual)
        END as cliente_nombre,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_email_manual
          ELSE COALESCE(u.email, r.cliente_email_manual)
        END as cliente_email
      FROM reservas r
      LEFT JOIN usuarios u ON r.usuario_id = u.usuario_id
      WHERE r.salon_id = $1 
        AND EXTRACT(YEAR FROM r.fecha_evento) = $2
        AND EXTRACT(MONTH FROM r.fecha_evento) = $3
      ORDER BY r.fecha_evento ASC, r.hora_inicio ASC
    `;

    try {
      const result = await pool.query(query, [salonId, año, mes]);
      return result.rows;
    } catch (error) {
      console.error('Error en getReservasSalonMes:', error);
      throw error;
    }
  }
};