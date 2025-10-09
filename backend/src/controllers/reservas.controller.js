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
      mensaje // 🔹 Campo para el email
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

    // Verificar que el salón existe
    const { pool } = await import('../db.js');
    const salonResult = await pool.query('SELECT id, precio_base FROM salones WHERE id = $1', [salon_id]);
    
    if (salonResult.rows.length === 0) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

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

    // Crear la reserva (con mensaje incluido)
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
      estado: 'pendiente',
      mensaje: mensaje || '' // 🔹 Pasar mensaje al servicio
    });

    res.status(201).json({
      message: 'Reserva creada exitosamente. Se han enviado emails de confirmación.',
      reserva: nuevaReserva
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
    const propietarioId = req.user.id;
    
    const reserva = await reservasService.getReservaById(reservaId, propietarioId);
    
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
    const estadosValidos = ['pendiente', 'confirmada', 'cancelada', 'completada'];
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