import { turnosService } from '../services/turnos.service.js';
import { salonesService } from '../services/salones.service.js';

// Obtener todos los turnos de un salón (público)
export const getTurnosBySalon = async (req, res) => {
  try {
    const { salonId } = req.params;
    const turnos = await turnosService.getTurnosBySalon(salonId);
    res.json(turnos);
  } catch (error) {
    console.error('Error en getTurnosBySalon:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener turnos disponibles para una fecha específica (público)
export const getTurnosDisponiblesPorFecha = async (req, res) => {
  try {
    const { salonId, fecha } = req.params;

    // Validar fecha
    const fechaObj = new Date(fecha);
    if (isNaN(fechaObj.getTime())) {
      return res.status(400).json({ error: 'Fecha inválida' });
    }

    const turnos = await turnosService.getTurnosDisponiblesPorFecha(salonId, fecha);
    res.json(turnos);
  } catch (error) {
    console.error('Error en getTurnosDisponiblesPorFecha:', error);
    res.status(500).json({ error: error.message });
  }
};

// Crear un nuevo turno (solo propietario)
export const createTurno = async (req, res) => {
  try {
    const { salonId } = req.params;
    const usuarioId = req.user.id;

    // Verificar que el salón pertenece al usuario
    const salon = await salonesService.getSalonById(salonId);
    if (!salon) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salon.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para crear turnos en este salón' });
    }

    // Validaciones
    const { nombre, hora_inicio, hora_fin, precio } = req.body;
    if (!nombre || !hora_inicio || !hora_fin || !precio) {
      return res.status(400).json({
        error: 'Los campos nombre, hora_inicio, hora_fin y precio son obligatorios'
      });
    }

    // Validar que la hora de inicio y fin no sean exactamente iguales (evitar turnos de 0 mins)
    if (hora_inicio === hora_fin) {
      return res.status(400).json({
        error: 'La hora de inicio y fin no pueden ser iguales'
      });
    }

    const turnoData = {
      ...req.body,
      salon_id: salonId
    };

    const nuevoTurno = await turnosService.createTurno(turnoData);
    res.status(201).json(nuevoTurno);
  } catch (error) {
    console.error('Error en createTurno:', error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar un turno existente (solo propietario)
export const updateTurno = async (req, res) => {
  try {
    const { salonId, turnoId } = req.params;
    const usuarioId = req.user.id;

    // Verificar que el salón pertenece al usuario
    const salon = await salonesService.getSalonById(salonId);
    if (!salon) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salon.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para editar turnos de este salón' });
    }

    // Verificar que el turno pertenece al salón
    const turnoExistente = await turnosService.getTurnoById(turnoId);
    if (!turnoExistente) {
      return res.status(404).json({ error: 'Turno no encontrado' });
    }

    if (turnoExistente.salon_id !== parseInt(salonId)) {
      return res.status(403).json({ error: 'Este turno no pertenece al salón especificado' });
    }

    // Validar horarios si se están actualizando
    if (req.body.hora_inicio && req.body.hora_fin) {
      if (req.body.hora_inicio === req.body.hora_fin) {
        return res.status(400).json({
          error: 'La hora de inicio y fin no pueden ser iguales'
        });
      }
    }

    const turnoActualizado = await turnosService.updateTurno(turnoId, req.body);
    res.json(turnoActualizado);
  } catch (error) {
    console.error('Error en updateTurno:', error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar un turno (solo propietario)
export const deleteTurno = async (req, res) => {
  try {
    const { salonId, turnoId } = req.params;
    const usuarioId = req.user.id;

    // Verificar que el salón pertenece al usuario
    const salon = await salonesService.getSalonById(salonId);
    if (!salon) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salon.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para eliminar turnos de este salón' });
    }

    // Verificar que el turno pertenece al salón
    const turnoExistente = await turnosService.getTurnoById(turnoId);
    if (!turnoExistente) {
      return res.status(404).json({ error: 'Turno no encontrado' });
    }

    if (turnoExistente.salon_id !== parseInt(salonId)) {
      return res.status(403).json({ error: 'Este turno no pertenece al salón especificado' });
    }

    await turnosService.deleteTurno(turnoId);
    res.json({ message: 'Turno eliminado exitosamente' });
  } catch (error) {
    console.error('Error en deleteTurno:', error);
    res.status(500).json({ error: error.message });
  }
};