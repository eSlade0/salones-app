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