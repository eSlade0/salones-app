import { reservasService } from '../services/reservas.service.js';

// ===== FUNCIONES PARA CLIENTES =====

// Crear nueva reserva (para clientes)
export const createReserva = async (req, res) => {
  try {
    const clienteId = req.user.id;
    const {
      salon_id,
      turno_id,
      fecha_evento,
      hora_inicio,
      hora_fin,
      precio_total,
      horas_extension,
      precio_extension,
      mensaje,
      servicios_adicionales
    } = req.body;

    // Validaciones básicas
    if (!salon_id || !fecha_evento || !hora_inicio || !hora_fin || !precio_total) {
      return res.status(400).json({
        error: 'Todos los campos son obligatorios: salon_id, fecha_evento, hora_inicio, hora_fin, precio_total'
      });
    }

    // Validar que la fecha sea futura
    const fechaEvento = new Date(fecha_evento);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fechaEvento < hoy) {
      return res.status(400).json({ error: 'La fecha del evento debe ser futura' });
    }

    // Validar horarios
    if (hora_inicio >= hora_fin) {
      return res.status(400).json({ error: 'La hora de inicio debe ser anterior a la hora de fin' });
    }

    // Verificar que el salón existe y obtener su modo de reserva
    const { pool } = await import('../db.js');
    const salonResult = await pool.query('SELECT id, precio_base, modo_reserva FROM salones WHERE id = $1', [salon_id]);

    if (salonResult.rows.length === 0) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    const salon = salonResult.rows[0];
    const modoReserva = salon.modo_reserva || 'automatico';

    // Si se especifica turno_id, verificar que existe y pertenece al salón
    if (turno_id) {
      const turnoResult = await pool.query(
        'SELECT id FROM turnos_salon WHERE id = $1 AND salon_id = $2 AND activo = true',
        [turno_id, salon_id]
      );

      if (turnoResult.rows.length === 0) {
        return res.status(404).json({ error: 'Turno no encontrado o no activo' });
      }
    }

    // Verificar disponibilidad
    const disponible = await reservasService.verificarDisponibilidad(
      salon_id,
      fecha_evento,
      hora_inicio,
      hora_fin,
      null,
      turno_id
    );

    if (!disponible) {
      return res.status(409).json({
        error: 'El salón no está disponible en el horario seleccionado'
      });
    }

    // Determinar el estado inicial basado en el modo de reserva
    let estadoInicial;
    let estadoPago;

    if (modoReserva === 'automatico') {
      // Modo automático: requiere pago inmediato para confirmarse
      estadoInicial = 'pendiente_pago';
      estadoPago = 'pendiente_pago';
    } else {
      // Modo manual: queda pendiente hasta que el propietario apruebe
      estadoInicial = 'pendiente';
      estadoPago = 'pendiente';
    }

    // Crear la reserva
    const nuevaReserva = await reservasService.createReserva({
      salon_id,
      usuario_id: clienteId,
      turno_id: turno_id || null,
      fecha_evento,
      hora_inicio,
      hora_fin,
      precio_total,
      horas_extension: horas_extension || 0,
      precio_extension: precio_extension || 0,
      estado: estadoInicial,
      estado_pago: estadoPago,
      mensaje: mensaje || '',
      modo_reserva: modoReserva,
      servicios_adicionales: servicios_adicionales || []
    });

    // Mensaje de respuesta según el modo
    const mensaje_respuesta = modoReserva === 'automatico'
      ? 'Reserva confirmada exitosamente. Se han enviado emails de confirmación.'
      : 'Reserva creada. El propietario revisará tu solicitud y te contactará pronto.';

    res.status(201).json({
      message: mensaje_respuesta,
      reserva: nuevaReserva,
      modo_reserva: modoReserva
    });

  } catch (error) {
    console.error('Error en createReserva:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener reservas del cliente actual
export const getReservasCliente = async (req, res) => {
  try {
    const clienteId = req.user.id;
    const reservas = await reservasService.getReservasByCliente(clienteId);
    res.json(reservas);
  } catch (error) {
    console.error('Error en getReservasCliente:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener disponibilidad de un salón en una fecha específica
export const getDisponibilidadSalon = async (req, res) => {
  try {
    const { salonId, fecha } = req.params;

    // Validar fecha
    const fechaObj = new Date(fecha);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fechaObj < hoy) {
      return res.status(400).json({ error: 'La fecha debe ser actual o futura' });
    }

    const disponibilidad = await reservasService.getDisponibilidadDia(salonId, fecha);
    res.json(disponibilidad);
  } catch (error) {
    console.error('Error en getDisponibilidadSalon:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener fechas ocupadas de un salón (para calendario público)
export const getFechasOcupadas = async (req, res) => {
  try {
    const { salonId } = req.params;
    const { fechaInicio, fechaFin } = req.query;

    if (!fechaInicio || !fechaFin) {
      return res.status(400).json({
        error: 'Debes proporcionar fechaInicio y fechaFin'
      });
    }

    const fechas = await reservasService.getFechasOcupadas(salonId, fechaInicio, fechaFin);
    res.json(fechas);
  } catch (error) {
    console.error('Error en getFechasOcupadas:', error);
    res.status(500).json({ error: error.message });
  }
};

// ===== FUNCIONES PARA PROPIETARIOS =====

// Obtener todas las reservas del propietario
export const getReservasByPropietario = async (req, res) => {
  try {
    const propietarioId = req.user.id;
    const reservas = await reservasService.getReservasByPropietario(propietarioId);
    res.json(reservas);
  } catch (error) {
    console.error('Error en getReservasByPropietario:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener una reserva específica por ID
export const getReservaById = async (req, res) => {
  try {
    const reservaId = req.params.id;
    const userId = req.user.id; // Puede ser cliente o propietario

    const reserva = await reservasService.getReservaById(reservaId, userId);

    if (!reserva) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    res.json(reserva);
  } catch (error) {
    console.error('Error en getReservaById:', error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar el estado de una reserva
export const updateEstadoReserva = async (req, res) => {
  try {
    const reservaId = req.params.id;
    const { estado } = req.body;
    const propietarioId = req.user.id;

    // Validar estado
    const estadosValidos = ['pendiente', 'pendiente_confirmacion', 'pendiente_pago', 'confirmada', 'cancelada', 'completada'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        error: `Estado inválido. Estados válidos: ${estadosValidos.join(', ')}`
      });
    }

    const reservaActualizada = await reservasService.updateEstadoReserva(
      reservaId,
      estado,
      propietarioId
    );

    res.json({
      message: 'Estado de reserva actualizado exitosamente',
      reserva: reservaActualizada
    });
  } catch (error) {
    console.error('Error en updateEstadoReserva:', error);

    if (error.message === 'Reserva no encontrada o no tienes permisos') {
      return res.status(403).json({ error: error.message });
    }

    res.status(500).json({ error: error.message });
  }
};

// Obtener estadísticas de reservas
export const getEstadisticasReservas = async (req, res) => {
  try {
    const propietarioId = req.user.id;
    const estadisticas = await reservasService.getEstadisticasReservas(propietarioId);

    // Convertir strings a números y formatear
    const estadisticasFormateadas = {
      totalReservas: parseInt(estadisticas.total_reservas) || 0,
      pendientes: parseInt(estadisticas.pendientes) || 0,
      confirmadas: parseInt(estadisticas.confirmadas) || 0,
      canceladas: parseInt(estadisticas.canceladas) || 0,
      completadas: parseInt(estadisticas.completadas) || 0,
      ingresosTotales: parseFloat(estadisticas.ingresos_totales) || 0,
      ingresosMesActual: parseFloat(estadisticas.ingresos_mes_actual) || 0
    };

    res.json(estadisticasFormateadas);
  } catch (error) {
    console.error('Error en getEstadisticasReservas:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener reservas próximas
export const getReservasProximas = async (req, res) => {
  try {
    const propietarioId = req.user.id;
    const limite = parseInt(req.query.limite) || 5;

    const reservasProximas = await reservasService.getReservasProximas(propietarioId, limite);
    res.json(reservasProximas);
  } catch (error) {
    console.error('Error en getReservasProximas:', error);
    res.status(500).json({ error: error.message });
  }
};

// Verificar disponibilidad de un salón
export const verificarDisponibilidad = async (req, res) => {
  try {
    const { salonId, fechaEvento, horaInicio, horaFin } = req.query;
    const propietarioId = req.user.id;

    if (!salonId || !fechaEvento || !horaInicio || !horaFin) {
      return res.status(400).json({
        error: 'Faltan parámetros: salonId, fechaEvento, horaInicio, horaFin'
      });
    }

    // Verificar que el salón pertenece al propietario
    const verificarSalonQuery = `
      SELECT id FROM salones WHERE id = $1 AND usuario_id = $2
    `;
    const { pool } = await import('../db.js');
    const salonResult = await pool.query(verificarSalonQuery, [salonId, propietarioId]);

    if (salonResult.rows.length === 0) {
      return res.status(403).json({ error: 'Salón no encontrado o no tienes permisos' });
    }

    const disponible = await reservasService.verificarDisponibilidad(
      salonId,
      fechaEvento,
      horaInicio,
      horaFin
    );

    res.json({ disponible });
  } catch (error) {
    console.error('Error en verificarDisponibilidad:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener reservas de un salón en un mes específico (para calendario propietario)
export const getReservasSalonMes = async (req, res) => {
  try {
    const { salonId, año, mes } = req.params;
    const propietarioId = req.user.id;

    const reservas = await reservasService.getReservasSalonMes(
      parseInt(salonId),
      parseInt(año),
      parseInt(mes),
      propietarioId
    );

    res.json(reservas);
  } catch (error) {
    console.error('Error en getReservasSalonMes:', error);

    if (error.message === 'Salón no encontrado o no tienes permisos') {
      return res.status(403).json({ error: error.message });
    }

    res.status(500).json({ error: error.message });
  }
};

// 🆕 Aprobar reserva manual (solo para propietarios)
export const aprobarReservaManual = async (req, res) => {
  try {
    const reservaId = req.params.id;
    const propietarioId = req.user.id;

    // Verificar que la reserva existe y pertenece al propietario
    const { pool } = await import('../db.js');
    const verificarQuery = `
      SELECT r.*, s.usuario_id as propietario_id, s.modo_reserva
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE r.id = $1
    `;

    const result = await pool.query(verificarQuery, [reservaId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    const reserva = result.rows[0];

    if (reserva.propietario_id !== propietarioId) {
      return res.status(403).json({ error: 'No tienes permisos para aprobar esta reserva' });
    }

    if (reserva.estado !== 'pendiente') {
      return res.status(400).json({ error: 'Solo se pueden aprobar reservas pendientes' });
    }

    // Actualizar estado a pendiente_pago
    const updateQuery = `
      UPDATE reservas
      SET estado = 'pendiente_pago', updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;

    const updateResult = await pool.query(updateQuery, [reservaId]);
    const reservaActualizada = updateResult.rows[0];

    // TODO: Enviar email al cliente con link de pago (ficticio)
    // En este caso, el link será a /pago-ficticio/:reservaId

    res.json({
      message: 'Reserva aprobada. Se ha notificado al cliente para realizar el pago.',
      reserva: reservaActualizada
    });

  } catch (error) {
    console.error('Error en aprobarReservaManual:', error);
    res.status(500).json({ error: error.message });
  }
};

// 🆕 Rechazar reserva manual (solo para propietarios)
export const rechazarReservaManual = async (req, res) => {
  try {
    const reservaId = req.params.id;
    const propietarioId = req.user.id;
    const { motivo } = req.body;

    // Verificar que la reserva existe y pertenece al propietario
    const { pool } = await import('../db.js');
    const verificarQuery = `
      SELECT r.*, s.usuario_id as propietario_id
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE r.id = $1
    `;

    const result = await pool.query(verificarQuery, [reservaId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    const reserva = result.rows[0];

    if (reserva.propietario_id !== propietarioId) {
      return res.status(403).json({ error: 'No tienes permisos para rechazar esta reserva' });
    }

    if (reserva.estado !== 'pendiente') {
      return res.status(400).json({ error: 'Solo se pueden rechazar reservas pendientes' });
    }

    // Actualizar estado a cancelada
    const updateQuery = `
      UPDATE reservas
      SET estado = 'cancelada', updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;

    const updateResult = await pool.query(updateQuery, [reservaId]);
    const reservaActualizada = updateResult.rows[0];

    // TODO: Enviar email al cliente notificando el rechazo

    res.json({
      message: 'Reserva rechazada. Se ha notificado al cliente.',
      reserva: reservaActualizada
    });

  } catch (error) {
    console.error('Error en rechazarReservaManual:', error);
    res.status(500).json({ error: error.message });
  }
};

// 🆕 Procesar pago ficticio
export const procesarPagoFicticio = async (req, res) => {
  try {
    const reservaId = req.params.reservaId;

    // Obtener información de la reserva
    const { pool } = await import('../db.js');
    const reservaQuery = `
      SELECT r.*, s.nombre as salon_nombre
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE r.id = $1
    `;

    const result = await pool.query(reservaQuery, [reservaId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    const reserva = result.rows[0];

    if (reserva.estado !== 'pendiente_pago') {
      return res.status(400).json({ error: 'Esta reserva no está en estado pendiente de pago' });
    }

    // Simular pago exitoso: actualizar estado a confirmada y estado_pago a pagado
    const updateQuery = `
      UPDATE reservas
      SET estado = 'confirmada', estado_pago = 'pagado', fecha_confirmacion = NOW(), updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;

    const updateResult = await pool.query(updateQuery, [reservaId]);
    const reservaActualizada = updateResult.rows[0];

    // TODO: Enviar emails de confirmación a cliente y propietario

    res.json({
      message: '¡Pago procesado exitosamente! Reserva confirmada.',
      reserva: reservaActualizada
    });

  } catch (error) {
    console.error('Error en procesarPagoFicticio:', error);
    res.status(500).json({ error: error.message });
  }
};

// 🆕 Crear reserva manual (solo para propietarios) - Sistema Híbrido
export const createReservaManual = async (req, res) => {
  try {
    const {
      salon_id,
      fecha_evento,
      hora_inicio,
      hora_fin,
      precio_total,
      tipo_cliente, // 'usuario_registrado' o 'cliente_externo'
      usuario_id, // Solo para tipo_cliente='usuario_registrado'
      cliente_nombre, // Solo para tipo_cliente='cliente_externo'
      cliente_email, // Solo para tipo_cliente='cliente_externo'
      cliente_telefono, // Solo para tipo_cliente='cliente_externo'
      notas
    } = req.body;

    const propietario_id = req.user.id;

    // Validaciones básicas
    if (!salon_id || !fecha_evento || !hora_inicio || !hora_fin || !precio_total || !tipo_cliente) {
      return res.status(400).json({
        error: 'Faltan campos obligatorios: salon_id, fecha_evento, hora_inicio, hora_fin, precio_total, tipo_cliente'
      });
    }

    // Validar tipo_cliente
    if (!['usuario_registrado', 'cliente_externo'].includes(tipo_cliente)) {
      return res.status(400).json({
        error: 'tipo_cliente debe ser "usuario_registrado" o "cliente_externo"'
      });
    }

    // Validar según tipo_cliente
    if (tipo_cliente === 'usuario_registrado' && !usuario_id) {
      return res.status(400).json({
        error: 'Se requiere usuario_id para tipo_cliente="usuario_registrado"'
      });
    }

    if (tipo_cliente === 'cliente_externo' && !cliente_nombre) {
      return res.status(400).json({
        error: 'Se requiere cliente_nombre para tipo_cliente="cliente_externo"'
      });
    }

    // Validar que el salón pertenezca al propietario
    const { pool } = await import('../db.js');
    const salonResult = await pool.query(
      'SELECT id, usuario_id FROM salones WHERE id = $1 AND usuario_id = $2',
      [salon_id, propietario_id]
    );

    if (salonResult.rows.length === 0) {
      return res.status(403).json({
        error: 'No tienes permiso para crear reservas en este salón'
      });
    }

    // Si es usuario registrado, verificar que existe
    if (tipo_cliente === 'usuario_registrado') {
      const usuarioResult = await pool.query(
        'SELECT usuario_id, nombre, email, telefono FROM usuarios WHERE usuario_id = $1',
        [usuario_id]
      );

      if (usuarioResult.rows.length === 0) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
    }

    // Validar que la fecha sea presente o futura
    const fechaEvento = new Date(fecha_evento);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fechaEvento < hoy) {
      return res.status(400).json({ error: 'La fecha del evento debe ser actual o futura' });
    }

    // Validar horarios
    if (hora_inicio >= hora_fin) {
      return res.status(400).json({ error: 'La hora de inicio debe ser anterior a la hora de fin' });
    }

    // Verificar si el día está bloqueado
    const diaBloqueadoResult = await pool.query(
      'SELECT id FROM salon_dias_bloqueados WHERE salon_id = $1 AND fecha = $2',
      [salon_id, fecha_evento]
    );

    if (diaBloqueadoResult.rows.length > 0) {
      return res.status(400).json({ error: 'Este día está bloqueado' });
    }

    // Verificar si ya existe una reserva activa para ese día
    const reservaExistenteResult = await pool.query(
      `SELECT id FROM reservas 
       WHERE salon_id = $1 
       AND fecha_evento = $2 
       AND estado IN ('pendiente', 'pendiente_confirmacion', 'confirmada')`,
      [salon_id, fecha_evento]
    );

    if (reservaExistenteResult.rows.length > 0) {
      return res.status(409).json({
        error: 'Ya existe una reserva activa para este día en este salón'
      });
    }

    // Crear la reserva manual según tipo_cliente
    let insertQuery, queryParams;

    if (tipo_cliente === 'usuario_registrado') {
      insertQuery = `
        INSERT INTO reservas 
        (salon_id, usuario_id, fecha_evento, hora_inicio, hora_fin, precio_total, 
         estado, estado_pago, tipo_cliente, created_at) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
        RETURNING *
      `;

      queryParams = [
        salon_id,
        usuario_id,
        fecha_evento,
        hora_inicio,
        hora_fin,
        precio_total,
        'confirmada', // Estado de la reserva
        'pagado', // Estado de pago (asumimos que las reservas manuales están pagadas)
        'usuario_registrado'
      ];
    } else {
      // cliente_externo
      insertQuery = `
        INSERT INTO reservas 
        (salon_id, fecha_evento, hora_inicio, hora_fin, precio_total, 
         estado, estado_pago, cliente_nombre_manual, cliente_email_manual, 
         cliente_telefono_manual, tipo_cliente, created_at) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
        RETURNING *
      `;

      queryParams = [
        salon_id,
        fecha_evento,
        hora_inicio,
        hora_fin,
        precio_total,
        'confirmada', // Estado de la reserva
        'pagado', // Estado de pago
        cliente_nombre,
        cliente_email || null,
        cliente_telefono || null,
        'cliente_externo'
      ];
    }

    const result = await pool.query(insertQuery, queryParams);

    // Obtener la reserva completa con información del salón y usuario (si aplica)
    const reservaCompleta = await pool.query(
      `SELECT 
        r.id,
        r.salon_id,
        r.usuario_id,
        r.fecha_evento,
        r.hora_inicio,
        r.hora_fin,
        r.precio_total,
        r.estado,
        r.estado_pago,
        r.tipo_cliente,
        r.cliente_nombre_manual,
        r.cliente_email_manual,
        r.cliente_telefono_manual,
        r.created_at,
        s.nombre as salon_nombre, 
        s.direccion as salon_direccion,
        CASE 
          WHEN r.tipo_cliente = 'usuario_registrado' THEN u.nombre
          ELSE r.cliente_nombre_manual
        END as cliente_nombre,
        CASE 
          WHEN r.tipo_cliente = 'usuario_registrado' THEN u.email
          ELSE r.cliente_email_manual
        END as cliente_email,
        CASE 
          WHEN r.tipo_cliente = 'usuario_registrado' THEN u.telefono
          ELSE r.cliente_telefono_manual
        END as cliente_telefono
       FROM reservas r 
       JOIN salones s ON r.salon_id = s.id 
       LEFT JOIN usuarios u ON r.usuario_id = u.usuario_id AND r.tipo_cliente = 'usuario_registrado'
       WHERE r.id = $1`,
      [result.rows[0].id]
    );

    res.status(201).json({
      message: 'Reserva manual creada exitosamente',
      reserva: reservaCompleta.rows[0]
    });

    const nombreCliente = tipo_cliente === 'usuario_registrado'
      ? reservaCompleta.rows[0].cliente_nombre
      : cliente_nombre;

    // Obtener el email del cliente a notificar
    const emailToUse = tipo_cliente === 'usuario_registrado'
      ? reservaCompleta.rows[0].cliente_email
      : cliente_email;

    if (emailToUse) {
      try {
        console.log(`⏳ Preparando email de confirmación para ${emailToUse}...`);

        // Obtener datos completos de la reserva para el PDF
        const datosCompletos = await reservasService.getDatosCompletosReserva(result.rows[0].id);

        if (datosCompletos) {
          // Importar servicios dinámicamente para generar PDF y enviar el email de comprobante
          const { generarComprobantePDF } = await import('../services/pdf.service.js');
          const { enviarEmailComprobanteReserva } = await import('../services/email.service.js');

          // Generar el PDF
          console.log('📄 Generando comprobante PDF para reserva manual...');
          const pdfBuffer = await generarComprobantePDF(datosCompletos);

          // Enviar email con el PDF adjunto (El template dice "Reserva Confirmada")
          console.log('📧 Enviando email con comprobante...');
          await enviarEmailComprobanteReserva(datosCompletos, pdfBuffer);

          console.log('✅ Comprobante generado y enviado exitosamente al cliente: ' + emailToUse);
        }
      } catch (emailError) {
        console.error('⚠️ Error al generar/enviar comprobante PDF de reserva manual:', emailError);
      }
    }

    console.log(`✅ Reserva manual creada: ID ${result.rows[0].id} para ${nombreCliente} (${tipo_cliente})`);

  } catch (error) {
    console.error('Error al crear reserva manual:', error);
    res.status(500).json({
      error: 'Error al crear la reserva manual',
      details: error.message
    });
  }
};

export const descargarComprobantePDF = async (req, res) => {
  try {
    const reservaId = req.params.id;
    const usuarioId = req.user.id;

    // Verificar que la reserva existe y pertenece al usuario o es el propietario
    const verificarQuery = `
      SELECT 
        r.id,
        r.estado,
        r.usuario_id,
        s.usuario_id as propietario_id
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE r.id = $1
    `;

    const { pool } = await import('../db.js');
    const verificarResult = await pool.query(verificarQuery, [reservaId]);

    if (verificarResult.rows.length === 0) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    const reserva = verificarResult.rows[0];

    // Verificar permisos: debe ser el cliente o el propietario
    if (reserva.usuario_id !== usuarioId && reserva.propietario_id !== usuarioId) {
      return res.status(403).json({
        error: 'No tienes permisos para descargar este comprobante'
      });
    }

    // Solo se puede descargar si está confirmada, pagada o completada
    const estadosPermitidos = ['confirmada', 'pagada', 'completada'];
    if (!estadosPermitidos.includes(reserva.estado)) {
      return res.status(400).json({
        error: 'El comprobante solo está disponible para reservas confirmadas'
      });
    }

    // Obtener datos completos de la reserva
    const { reservasService } = await import('../services/reservas.service.js');
    const datosCompletos = await reservasService.getDatosCompletosReserva(reservaId);

    if (!datosCompletos) {
      return res.status(404).json({ error: 'No se pudieron obtener los datos de la reserva' });
    }

    // Generar el PDF
    const { generarComprobantePDF } = await import('../services/pdf.service.js');
    const pdfBuffer = await generarComprobantePDF(datosCompletos);

    // Configurar headers para descarga
    const nombreArchivo = `Comprobante_${datosCompletos.codigo_reserva || 'Reserva_' + reservaId}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // Enviar el PDF
    res.send(pdfBuffer);

    console.log(`✅ Comprobante descargado: ${nombreArchivo}`);

  } catch (error) {
    console.error('Error en descargarComprobantePDF:', error);
    res.status(500).json({
      error: 'Error al generar el comprobante',
      details: error.message
    });
  }
};

export const reenviarComprobante = async (req, res) => {
  try {
    const reservaId = req.params.id;
    const usuarioId = req.user.id;

    // Verificar que la reserva existe y pertenece al usuario
    const verificarQuery = `
      SELECT 
        r.id,
        r.estado,
        r.usuario_id
      FROM reservas r
      WHERE r.id = $1 AND r.usuario_id = $2
    `;

    const { pool } = await import('../db.js');
    const verificarResult = await pool.query(verificarQuery, [reservaId, usuarioId]);

    if (verificarResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Reserva no encontrada o no tienes permisos'
      });
    }

    const reserva = verificarResult.rows[0];

    // Solo se puede re-enviar si está confirmada, pagada o completada
    const estadosPermitidos = ['confirmada', 'pagada', 'completada'];
    if (!estadosPermitidos.includes(reserva.estado)) {
      return res.status(400).json({
        error: 'El comprobante solo está disponible para reservas confirmadas'
      });
    }

    // Obtener datos completos de la reserva
    const { reservasService } = await import('../services/reservas.service.js');
    const datosCompletos = await reservasService.getDatosCompletosReserva(reservaId);

    if (!datosCompletos) {
      return res.status(404).json({ error: 'No se pudieron obtener los datos de la reserva' });
    }

    // Generar el PDF
    const { generarComprobantePDF } = await import('../services/pdf.service.js');
    const pdfBuffer = await generarComprobantePDF(datosCompletos);

    // Enviar por email
    const { enviarEmailComprobanteReserva } = await import('../services/email.service.js');
    const resultado = await enviarEmailComprobanteReserva(datosCompletos, pdfBuffer);

    if (resultado.success) {
      res.json({
        message: 'Comprobante enviado exitosamente a tu email',
        email: datosCompletos.cliente_email
      });
    } else {
      res.status(500).json({
        error: 'Error al enviar el comprobante',
        details: resultado.error
      });
    }

    console.log(`✅ Comprobante re-enviado para reserva ${reservaId}`);

  } catch (error) {
    console.error('Error en reenviarComprobante:', error);
    res.status(500).json({
      error: 'Error al re-enviar el comprobante',
      details: error.message
    });
  }
};