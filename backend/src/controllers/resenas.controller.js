import { resenasService } from '../services/resenas.service.js';

// Crear nueva reseña (solo usuarios con reserva completada)
export const createResena = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { salon_id, puntuacion, comentario } = req.body;

    // Validaciones básicas
    if (!salon_id || !puntuacion) {
      return res.status(400).json({
        error: 'El salon_id y puntuacion son obligatorios'
      });
    }

    if (puntuacion < 1 || puntuacion > 5) {
      return res.status(400).json({
        error: 'La puntuación debe estar entre 1 y 5'
      });
    }

    // Verificar que el salón existe
    const { pool } = await import('../db.js');
    const salonResult = await pool.query('SELECT id FROM salones WHERE id = $1', [salon_id]);

    if (salonResult.rows.length === 0) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    // Verificar que el usuario tiene al menos una reserva completada en este salón
    const tieneReservaCompletada = await resenasService.verificarReservaCompletada(
      usuarioId,
      salon_id
    );

    if (!tieneReservaCompletada) {
      return res.status(403).json({
        error: 'Solo puedes reseñar salones donde hayas completado una reserva'
      });
    }

    // Verificar que no haya reseñado este salón anteriormente
    const yaReseno = await resenasService.verificarResenaExistente(usuarioId, salon_id);

    if (yaReseno) {
      return res.status(409).json({
        error: 'Ya has reseñado este salón. Puedes editar tu reseña existente.'
      });
    }

    // Crear la reseña
    const nuevaResena = await resenasService.createResena({
      salon_id,
      usuario_id: usuarioId,
      puntuacion,
      comentario: comentario || ''
    });

    res.status(201).json({
      message: 'Reseña creada exitosamente',
      resena: nuevaResena
    });

  } catch (error) {
    console.error('Error en createResena:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener reseñas de un salón
export const getResenasBySalon = async (req, res) => {
  try {
    const { salonId } = req.params;
    const resenas = await resenasService.getResenasBySalon(salonId);
    res.json(resenas);
  } catch (error) {
    console.error('Error en getResenasBySalon:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener reseña del usuario para un salón específico
export const getResenaUsuario = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { salonId } = req.params;

    const resena = await resenasService.getResenaUsuarioSalon(usuarioId, salonId);

    if (!resena) {
      return res.status(404).json({ error: 'No has reseñado este salón' });
    }

    res.json(resena);
  } catch (error) {
    console.error('Error en getResenaUsuario:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener todas las reseñas escritas por un usuario en particular
export const getMisResenas = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const misResenas = await resenasService.getMisResenas(usuarioId);
    res.json(misResenas);
  } catch (error) {
    console.error('Error en getMisResenas:', error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar reseña propia
export const updateResena = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { id } = req.params;
    const { puntuacion, comentario } = req.body;

    // Validar puntuación
    if (puntuacion && (puntuacion < 1 || puntuacion > 5)) {
      return res.status(400).json({
        error: 'La puntuación debe estar entre 1 y 5'
      });
    }

    // Verificar que la reseña pertenece al usuario
    const resenaExistente = await resenasService.getResenaById(id);

    if (!resenaExistente) {
      return res.status(404).json({ error: 'Reseña no encontrada' });
    }

    if (resenaExistente.usuario_id !== usuarioId) {
      return res.status(403).json({
        error: 'No tienes permisos para editar esta reseña'
      });
    }

    // Actualizar la reseña
    const resenaActualizada = await resenasService.updateResena(id, {
      puntuacion: puntuacion !== undefined ? puntuacion : resenaExistente.puntuacion,
      comentario: comentario !== undefined ? comentario : resenaExistente.comentario
    });

    res.json({
      message: 'Reseña actualizada exitosamente',
      resena: resenaActualizada
    });

  } catch (error) {
    console.error('Error en updateResena:', error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar reseña propia
export const deleteResena = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { id } = req.params;

    // Verificar que la reseña pertenece al usuario
    const resenaExistente = await resenasService.getResenaById(id);

    if (!resenaExistente) {
      return res.status(404).json({ error: 'Reseña no encontrada' });
    }

    if (resenaExistente.usuario_id !== usuarioId) {
      return res.status(403).json({
        error: 'No tienes permisos para eliminar esta reseña'
      });
    }

    await resenasService.deleteResena(id);

    res.json({ message: 'Reseña eliminada exitosamente' });

  } catch (error) {
    console.error('Error en deleteResena:', error);
    res.status(500).json({ error: error.message });
  }
};

// Verificar si el usuario puede reseñar un salón
export const checkPuedeResenar = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { salonId } = req.params;

    // Verificar reserva completada
    const tieneReservaCompletada = await resenasService.verificarReservaCompletada(
      usuarioId,
      salonId
    );

    // Verificar si ya reseñó
    const yaReseno = await resenasService.verificarResenaExistente(usuarioId, salonId);

    res.json({
      puedeResenar: tieneReservaCompletada && !yaReseno,
      tieneReservaCompletada,
      yaReseno
    });

  } catch (error) {
    console.error('Error en checkPuedeResenar:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener estadísticas de reseñas de un salón
export const getEstadisticasResenas = async (req, res) => {
  try {
    const { salonId } = req.params;
    const estadisticas = await resenasService.getEstadisticasResenas(salonId);
    res.json(estadisticas);
  } catch (error) {
    console.error('Error en getEstadisticasResenas:', error);
    res.status(500).json({ error: error.message });
  }
};