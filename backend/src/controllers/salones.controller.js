import { salonesService } from '../services/salones.service.js';

export const getSalones = async (req, res) => {
  try {
    const { provincia, departamento, localidad, capacidadMin, capacidadMax, precioMax, servicios } = req.query;
    
    const filtros = {
      provincia,
      departamento,
      localidad,
      capacidadMin: capacidadMin ? parseInt(capacidadMin) : null,
      capacidadMax: capacidadMax ? parseInt(capacidadMax) : null,
      precioMax: precioMax ? parseFloat(precioMax) : null,
      servicios: servicios ? servicios.split(',') : []
    };

    const salones = await salonesService.getSalonesConFiltros(filtros);
    res.json(salones);
  } catch (error) {
    console.error('Error en getSalones:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getSalonById = async (req, res) => {
  try {
    const salon = await salonesService.getSalonById(req.params.id);
    if (!salon) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }
    res.json(salon);
  } catch (error) {
    console.error('Error en getSalonById:', error);
    res.status(500).json({ error: error.message });
  }
};

// Nuevos endpoints para el CRUD del propietario
export const getSalonesByPropietario = async (req, res) => {
  try {
    const usuarioId = req.user.id; // Viene del middleware de autenticación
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

    // Validaciones básicas
    const { nombre, provincia, departamento, localidad, capacidad, precio_base } = salonData;
    if (!nombre || !provincia || !departamento || !localidad || !capacidad || !precio_base) {
      return res.status(400).json({ 
        error: 'Los campos nombre, provincia, departamento, localidad, capacidad y precio_base son obligatorios' 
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

    // Verificar que el salón pertenece al usuario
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

    // Verificar que el salón pertenece al usuario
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