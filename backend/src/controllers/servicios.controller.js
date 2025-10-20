import { serviciosService } from '../services/servicios.service.js';

export const getAllServicios = async (req, res) => {
  try {
    const servicios = await serviciosService.getAllServicios();
    res.json(servicios);
  } catch (error) {
    console.error('Error en getAllServicios:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getServiciosBySalon = async (req, res) => {
  try {
    const salonId = req.params.salonId;
    const servicios = await serviciosService.getServiciosBySalon(salonId);
    res.json(servicios);
  } catch (error) {
    console.error('Error en getServiciosBySalon:', error);
    res.status(500).json({ error: error.message });
  }
};

export const updateSalonServicios = async (req, res) => {
  try {
    const salonId = req.params.salonId;
    const { servicios } = req.body;
    
    await serviciosService.updateSalonServicios(salonId, servicios);
    res.json({ message: 'Servicios actualizados exitosamente' });
  } catch (error) {
    console.error('Error en updateSalonServicios:', error);
    res.status(500).json({ error: error.message });
  }
};