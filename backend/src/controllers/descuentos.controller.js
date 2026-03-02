import { descuentosService } from '../services/descuentos.service.js';
import { salonesService } from '../services/salones.service.js';
import { turnosService } from '../services/turnos.service.js';

// Obtener descuentos de un salón (público)
export const getDescuentosBySalon = async (req, res) => {
    try {
        const { salonId } = req.params;
        const descuentos = await descuentosService.getDescuentosActivosBySalon(salonId);
        res.json(descuentos);
    } catch (error) {
        console.error('Error en getDescuentosBySalon:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener todos los descuentos (para propietario, incluye inactivos)
export const getAllDescuentosBySalon = async (req, res) => {
    try {
        const { salonId } = req.params;
        const usuarioId = req.user.id;

        // Verificar ownership
        const salon = await salonesService.getSalonById(salonId);
        if (!salon) {
            return res.status(404).json({ error: 'Salón no encontrado' });
        }
        if (salon.usuario_id !== usuarioId) {
            return res.status(403).json({ error: 'No tienes permisos' });
        }

        const descuentos = await descuentosService.getDescuentosBySalon(salonId);
        res.json(descuentos);
    } catch (error) {
        console.error('Error en getAllDescuentosBySalon:', error);
        res.status(500).json({ error: error.message });
    }
};

// Crear descuento
export const createDescuento = async (req, res) => {
    try {
        const { salonId } = req.params;
        const usuarioId = req.user.id;
        const { turno_id, porcentaje, motivo, fechas } = req.body;

        // Verificar ownership
        const salon = await salonesService.getSalonById(salonId);
        if (!salon) {
            return res.status(404).json({ error: 'Salón no encontrado' });
        }
        if (salon.usuario_id !== usuarioId) {
            return res.status(403).json({ error: 'No tienes permisos' });
        }

        // Validar turno pertenece al salón
        const turno = await turnosService.getTurnoById(turno_id);
        if (!turno || turno.salon_id !== parseInt(salonId)) {
            return res.status(400).json({ error: 'El turno no pertenece a este salón' });
        }

        // Validar porcentaje
        const pct = parseInt(porcentaje);
        if (isNaN(pct) || pct < 1 || pct > 99) {
            return res.status(400).json({ error: 'El porcentaje debe estar entre 1 y 99' });
        }

        // Validar fechas
        if (!fechas || !Array.isArray(fechas) || fechas.length === 0) {
            return res.status(400).json({ error: 'Debe seleccionar al menos una fecha' });
        }

        const descuento = await descuentosService.createDescuento({
            turno_id,
            salon_id: parseInt(salonId),
            porcentaje: pct,
            motivo,
            fechas
        });

        res.status(201).json(descuento);
    } catch (error) {
        console.error('Error en createDescuento:', error);
        res.status(500).json({ error: error.message });
    }
};

// Actualizar descuento
export const updateDescuento = async (req, res) => {
    try {
        const { salonId, id } = req.params;
        const usuarioId = req.user.id;

        // Verificar ownership
        const salon = await salonesService.getSalonById(salonId);
        if (!salon) {
            return res.status(404).json({ error: 'Salón no encontrado' });
        }
        if (salon.usuario_id !== usuarioId) {
            return res.status(403).json({ error: 'No tienes permisos' });
        }

        if (req.body.porcentaje) {
            const pct = parseInt(req.body.porcentaje);
            if (isNaN(pct) || pct < 1 || pct > 99) {
                return res.status(400).json({ error: 'El porcentaje debe estar entre 1 y 99' });
            }
        }

        const descuento = await descuentosService.updateDescuento(id, req.body);
        res.json(descuento);
    } catch (error) {
        console.error('Error en updateDescuento:', error);
        res.status(500).json({ error: error.message });
    }
};

// Eliminar descuento
export const deleteDescuento = async (req, res) => {
    try {
        const { salonId, id } = req.params;
        const usuarioId = req.user.id;

        // Verificar ownership
        const salon = await salonesService.getSalonById(salonId);
        if (!salon) {
            return res.status(404).json({ error: 'Salón no encontrado' });
        }
        if (salon.usuario_id !== usuarioId) {
            return res.status(403).json({ error: 'No tienes permisos' });
        }

        await descuentosService.deleteDescuento(id);
        res.json({ message: 'Descuento eliminado exitosamente' });
    } catch (error) {
        console.error('Error en deleteDescuento:', error);
        res.status(500).json({ error: error.message });
    }
};
