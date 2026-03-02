import { salonesService } from '../services/salones.service.js';

export const getSalones = async (req, res) => {
  try {
    const {
      provincia,
      departamento,
      localidad,
      capacidadMin,
      capacidadMax,
      precioMax,
      servicios,
      fecha,
      ordenar  // 🔹 NUEVO PARÁMETRO
    } = req.query;

    const filtros = {
      provincia,
      departamento,
      localidad,
      capacidadMin: capacidadMin ? parseInt(capacidadMin) : null,
      capacidadMax: capacidadMax ? parseInt(capacidadMax) : null,
      precioMax: precioMax ? parseFloat(precioMax) : null,
      servicios: servicios ? servicios.split(',') : [],
      fecha: fecha || null,
      ordenar: ordenar || 'recientes'  // 🔹 DEFAULT: recientes
    };

    const salones = await salonesService.getSalonesConFiltros(filtros);
    res.json(salones);
  } catch (error) {
    console.error('Error en getSalones:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getUbicacionesActivas = async (req, res) => {
  try {
    const ubicaciones = await salonesService.getUbicacionesActivas();
    res.json(ubicaciones);
  } catch (error) {
    console.error('Error en getUbicacionesActivas:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getSalonesByBounds = async (req, res) => {
  try {
    const { minLat, maxLat, minLng, maxLng } = req.query;

    if (!minLat || !maxLat || !minLng || !maxLng) {
      return res.status(400).json({
        error: 'Faltan parámetros de ubicación (minLat, maxLat, minLng, maxLng)'
      });
    }

    const bounds = {
      minLat: parseFloat(minLat),
      maxLat: parseFloat(maxLat),
      minLng: parseFloat(minLng),
      maxLng: parseFloat(maxLng),
    };

    const salones = await salonesService.getSalonesByBounds(bounds);
    res.json(salones);
  } catch (error) {
    console.error('Error en getSalonesByBounds:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getSalonById = async (req, res) => {
  try {
    const salon = await salonesService.getSalonById(req.params.id);
    if (!salon) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }
    // Registrar visita de forma asíncrona (no bloqueante para la respuesta)
    salonesService.registrarVisita(req.params.id, req.ip, req.headers['user-agent']);

    res.json(salon);
  } catch (error) {
    console.error('Error en getSalonById:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getSalonesByPropietario = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const salones = await salonesService.getSalonesByPropietario(usuarioId);
    res.json(salones);
  } catch (error) {
    console.error('Error en getSalonesByPropietario:', error);
    res.status(500).json({ error: error.message });
  }
};

export const createSalon = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const salonData = {
      ...req.body,
      usuario_id: usuarioId
    };

    const { nombre, provincia, departamento, localidad, capacidad, precio_base, modo_reserva } = salonData;
    if (!nombre || !provincia || !departamento || !localidad || !capacidad || !precio_base) {
      return res.status(400).json({
        error: 'Los campos nombre, provincia, departamento, localidad, capacidad y precio_base son obligatorios'
      });
    }

    // Validar modo_reserva si se proporciona
    if (modo_reserva && !['automatico', 'manual'].includes(modo_reserva)) {
      return res.status(400).json({
        error: 'El modo_reserva debe ser "automatico" o "manual"'
      });
    }

    const nuevoSalon = await salonesService.createSalon(salonData);
    res.status(201).json(nuevoSalon);
  } catch (error) {
    console.error('Error en createSalon:', error);
    res.status(500).json({ error: error.message });
  }
};

export const updateSalon = async (req, res) => {
  try {
    const salonId = req.params.id;
    const usuarioId = req.user.id;

    const salonExistente = await salonesService.getSalonById(salonId);
    if (!salonExistente) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salonExistente.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para editar este salón' });
    }

    const salonActualizado = await salonesService.updateSalon(salonId, req.body);
    res.json(salonActualizado);
  } catch (error) {
    console.error('Error en updateSalon:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteSalon = async (req, res) => {
  try {
    const salonId = req.params.id;
    const usuarioId = req.user.id;

    const salonExistente = await salonesService.getSalonById(salonId);
    if (!salonExistente) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salonExistente.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para eliminar este salón' });
    }

    await salonesService.deleteSalon(salonId);
    res.json({ message: 'Salón eliminado exitosamente' });
  } catch (error) {
    console.error('Error en deleteSalon:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getAllEtiquetas = async (req, res) => {
  try {
    const etiquetas = await salonesService.getAllEtiquetas();
    res.json(etiquetas);
  } catch (error) {
    console.error('Error en getAllEtiquetas:', error);
    res.status(500).json({ error: error.message });
  }
};

export const updateSalonEtiquetas = async (req, res) => {
  try {
    const salonId = req.params.id;
    const usuarioId = req.user.id;
    const { etiquetas } = req.body;

    const salonExistente = await salonesService.getSalonById(salonId);
    if (!salonExistente) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salonExistente.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para editar este salón' });
    }

    await salonesService.updateSalonEtiquetas(salonId, etiquetas);
    res.json({ message: 'Etiquetas actualizadas exitosamente' });
  } catch (error) {
    console.error('Error en updateSalonEtiquetas:', error);
    res.status(500).json({ error: error.message });
  }
};

export const addFotoToSalon = async (req, res) => {
  try {
    const salonId = req.params.id;
    const usuarioId = req.user.id;
    const { url, es_principal = false, orden = 0 } = req.body;

    const salonExistente = await salonesService.getSalonById(salonId);
    if (!salonExistente) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salonExistente.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para editar este salón' });
    }

    const nuevaFoto = await salonesService.addFotoToSalon(salonId, url, es_principal, orden);
    res.status(201).json(nuevaFoto);
  } catch (error) {
    console.error('Error en addFotoToSalon:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteFotoFromSalon = async (req, res) => {
  try {
    const fotoId = req.params.fotoId;
    const salonId = req.params.id;
    const usuarioId = req.user.id;

    const salonExistente = await salonesService.getSalonById(salonId);
    if (!salonExistente) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salonExistente.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para editar este salón' });
    }

    await salonesService.deleteFotoFromSalon(fotoId);
    res.json({ message: 'Foto eliminada exitosamente' });
  } catch (error) {
    console.error('Error en deleteFotoFromSalon:', error);
    res.status(500).json({ error: error.message });
  }
};

export const updateFotoPrincipal = async (req, res) => {
  try {
    const salonId = req.params.id;
    const fotoId = req.params.fotoId;
    const usuarioId = req.user.id;

    const salonExistente = await salonesService.getSalonById(salonId);
    if (!salonExistente) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salonExistente.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para editar este salón' });
    }

    await salonesService.updateFotoPrincipal(salonId, fotoId);
    res.json({ message: 'Foto principal actualizada exitosamente' });
  } catch (error) {
    console.error('Error en updateFotoPrincipal:', error);
    res.status(500).json({ error: error.message });
  }
};

export const updateDescuento = async (req, res) => {
  try {
    const salonId = req.params.id;
    const usuarioId = req.user.id;
    const { descuento_porcentaje, descuento_motivo, descuento_activo } = req.body;

    // Verificar que el salón existe y pertenece al usuario
    const salonExistente = await salonesService.getSalonById(salonId);
    if (!salonExistente) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    if (salonExistente.usuario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para modificar este salón' });
    }

    // Validar porcentaje si el descuento está activo
    if (descuento_activo) {
      const porcentaje = parseInt(descuento_porcentaje);
      if (isNaN(porcentaje) || porcentaje < 1 || porcentaje > 99) {
        return res.status(400).json({ error: 'El porcentaje de descuento debe estar entre 1 y 99' });
      }
    }

    const salonActualizado = await salonesService.updateDescuento(salonId, {
      descuento_porcentaje,
      descuento_motivo,
      descuento_activo
    });

    res.json(salonActualizado);
  } catch (error) {
    console.error('Error en updateDescuento:', error);
    res.status(500).json({ error: error.message });
  }
};