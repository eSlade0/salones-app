import { diasBloqueadosService } from '../services/diasBloqueados.service.js';

// Crear un día bloqueado
export const createDiaBloqueado = async (req, res) => {
  try {
    const { salonId } = req.params;
    const { fecha, motivo } = req.body;
    const propietarioId = req.user.id;

    // Validaciones
    if (!fecha) {
      return res.status(400).json({ error: 'La fecha es obligatoria' });
    }

    // Validar formato de fecha
    const fechaObj = new Date(fecha);
    if (isNaN(fechaObj.getTime())) {
      return res.status(400).json({ error: 'Formato de fecha inválido' });
    }

    const diaBloqueado = await diasBloqueadosService.createDiaBloqueado(
      salonId, 
      fecha, 
      motivo, 
      propietarioId
    );

    res.status(201).json({
      success: true,
      message: 'Día bloqueado exitosamente',
      diaBloqueado
    });
  } catch (error) {
    console.error('Error en createDiaBloqueado:', error);
    
    if (error.message === 'Salón no encontrado o no tienes permisos') {
      return res.status(404).json({ error: error.message });
    }
    
    if (error.message === 'No se puede bloquear una fecha pasada') {
      return res.status(400).json({ error: error.message });
    }
    
    if (error.message === 'Esta fecha ya está bloqueada') {
      return res.status(409).json({ error: error.message });
    }

    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Obtener días bloqueados de un salón específico
export const getDiasBloqueadosBySalon = async (req, res) => {
  try {
    const { salonId } = req.params;
    const propietarioId = req.user.id;

    const diasBloqueados = await diasBloqueadosService.getDiasBloqueadosBySalon(
      salonId, 
      propietarioId
    );

    res.json({
      success: true,
      diasBloqueados
    });
  } catch (error) {
    console.error('Error en getDiasBloqueadosBySalon:', error);
    
    if (error.message === 'Salón no encontrado o no tienes permisos') {
      return res.status(404).json({ error: error.message });
    }

    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Obtener días bloqueados de todos los salones del propietario
export const getDiasBloqueadosByPropietario = async (req, res) => {
  try {
    const propietarioId = req.user.id;

    const diasBloqueados = await diasBloqueadosService.getDiasBloqueadosByPropietario(
      propietarioId
    );

    res.json({
      success: true,
      diasBloqueados
    });
  } catch (error) {
    console.error('Error en getDiasBloqueadosByPropietario:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Eliminar un día bloqueado
export const deleteDiaBloqueado = async (req, res) => {
  try {
    const { diaBloqueadoId } = req.params;
    const propietarioId = req.user.id;

    const diaBloqueado = await diasBloqueadosService.deleteDiaBloqueado(
      diaBloqueadoId, 
      propietarioId
    );

    res.json({
      success: true,
      message: 'Día desbloqueado exitosamente',
      diaBloqueado
    });
  } catch (error) {
    console.error('Error en deleteDiaBloqueado:', error);
    
    if (error.message === 'Día bloqueado no encontrado o no tienes permisos') {
      return res.status(404).json({ error: error.message });
    }

    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Verificar si una fecha está bloqueada (para uso público)
export const isFechaBloqueada = async (req, res) => {
  try {
    const { salonId, fecha } = req.params;

    // Validar formato de fecha
    const fechaObj = new Date(fecha);
    if (isNaN(fechaObj.getTime())) {
      return res.status(400).json({ error: 'Formato de fecha inválido' });
    }

    const bloqueada = await diasBloqueadosService.isFechaBloqueada(salonId, fecha);

    res.json({
      success: true,
      bloqueada
    });
  } catch (error) {
    console.error('Error en isFechaBloqueada:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Obtener fechas bloqueadas en un rango (para uso público)
export const getFechasBloqueadasEnRango = async (req, res) => {
  try {
    const { salonId } = req.params;
    const { fechaInicio, fechaFin } = req.query;

    if (!fechaInicio || !fechaFin) {
      return res.status(400).json({ 
        error: 'Debes proporcionar fechaInicio y fechaFin' 
      });
    }

    // Validar formato de fechas
    const fechaInicioObj = new Date(fechaInicio);
    const fechaFinObj = new Date(fechaFin);
    
    if (isNaN(fechaInicioObj.getTime()) || isNaN(fechaFinObj.getTime())) {
      return res.status(400).json({ error: 'Formato de fecha inválido' });
    }

    const fechasBloqueadas = await diasBloqueadosService.getFechasBloqueadasEnRango(
      salonId, 
      fechaInicio, 
      fechaFin
    );

    res.json({
      success: true,
      fechasBloqueadas
    });
  } catch (error) {
    console.error('Error en getFechasBloqueadasEnRango:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
