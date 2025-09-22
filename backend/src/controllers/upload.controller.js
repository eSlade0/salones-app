// src/controllers/upload.controller.js
import { getFileUrl } from '../middlewares/uploadMiddleware.js';
import { salonesService } from '../services/salones.service.js';

export const uploadSalonPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se ha subido ningún archivo' });
    }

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

    // Generar URL del archivo
    const fileUrl = getFileUrl(req.file.filename, 'salones');
    
    // Determinar si debe ser la foto principal (si no tiene fotos aún)
    const esPrincipal = !salonExistente.fotos || salonExistente.fotos.length === 0;
    const orden = salonExistente.fotos ? salonExistente.fotos.length : 0;

    // Guardar la foto en la base de datos
    const nuevaFoto = await salonesService.addFotoToSalon(salonId, fileUrl, esPrincipal, orden);

    res.status(201).json({
      message: 'Foto subida exitosamente',
      foto: nuevaFoto
    });

  } catch (error) {
    console.error('Error en uploadSalonPhoto:', error);
    res.status(500).json({ error: error.message });
  }
};

export const uploadMultipleSalonPhotos = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No se han subido archivos' });
    }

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

    const fotosSubidas = [];
    const fotosExistentes = salonExistente.fotos || [];
    
    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      const fileUrl = getFileUrl(file.filename, 'salones');
      
      // Solo la primera foto será principal si no hay fotos existentes
      const esPrincipal = fotosExistentes.length === 0 && i === 0;
      const orden = fotosExistentes.length + i;

      const nuevaFoto = await salonesService.addFotoToSalon(salonId, fileUrl, esPrincipal, orden);
      fotosSubidas.push(nuevaFoto);
    }

    res.status(201).json({
      message: `${fotosSubidas.length} fotos subidas exitosamente`,
      fotos: fotosSubidas
    });

  } catch (error) {
    console.error('Error en uploadMultipleSalonPhotos:', error);
    res.status(500).json({ error: error.message });
  }
};