// src/controllers/admin.controller.js
import { AdminService } from "../services/admin.service.js";

export const getUsuarios = async (req, res) => {
  try {
    const { search, tipo, estado, page = 1 } = req.query;

    const filters = {
      search: search || '',
      tipo: tipo || 'todos',
      estado: estado || 'todos',
      page: parseInt(page),
      limit: 10
    };

    const result = await AdminService.getUsuarios(filters);

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    console.error("Error en getUsuarios:", error);
    res.status(500).json({
      success: false,
      error: "Error al obtener usuarios"
    });
  }
};

export const getUsuarioById = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await AdminService.getUsuarioById(id);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        error: "Usuario no encontrado"
      });
    }

    res.json({
      success: true,
      data: usuario
    });
  } catch (error) {
    console.error("Error en getUsuarioById:", error);
    res.status(500).json({
      success: false,
      error: "Error al obtener usuario"
    });
  }
};

export const getEstadisticas = async (req, res) => {
  try {
    const stats = await AdminService.getEstadisticas();

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error("Error en getEstadisticas:", error);
    res.status(500).json({
      success: false,
      error: "Error al obtener estadísticas"
    });
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    // Validar que el estado sea válido
    if (!['activo', 'suspendido', 'inactivo'].includes(estado)) {
      return res.status(400).json({
        success: false,
        error: "Estado inválido"
      });
    }

    const usuario = await AdminService.toggleUserStatus(id, estado);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        error: "Usuario no encontrado"
      });
    }

    res.json({
      success: true,
      message: `Usuario ${estado} correctamente`,
      data: usuario
    });
  } catch (error) {
    console.error("Error en toggleUserStatus:", error);
    res.status(500).json({
      success: false,
      error: "Error al actualizar estado del usuario"
    });
  }
};

export const deleteUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await AdminService.deleteUsuario(id);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        error: "Usuario no encontrado"
      });
    }

    res.json({
      success: true,
      message: "Usuario eliminado correctamente",
      data: usuario
    });
  } catch (error) {
    console.error("Error en deleteUsuario:", error);
    res.status(500).json({
      success: false,
      error: "Error al eliminar usuario"
    });
  }
};

export const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { rol } = req.body;

    const allowedRoles = [1, 2, 3];
    if (!allowedRoles.includes(Number(rol))) {
      return res.status(400).json({ success: false, error: 'Rol inválido' });
    }

    const usuario = await AdminService.changeUserRole(id, Number(rol));

    if (!usuario) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }

    res.json({ success: true, message: 'Rol actualizado correctamente', data: usuario });
  } catch (error) {
    console.error('Error en changeUserRole:', error);
    res.status(500).json({ success: false, error: 'Error al cambiar rol del usuario' });
  }
};

export const getSalones = async (req, res) => {
  try {
    const { busqueda, estado, propietario, capacidad } = req.query;

    const filtros = {
      busqueda,
      estado,
      propietario,
      capacidad
    };

    const salones = await AdminService.getSalones(filtros);

    res.json({
      success: true,
      data: salones
    });
  } catch (error) {
    console.error("Error en getSalones:", error);
    res.status(500).json({
      success: false,
      error: "Error al obtener salones"
    });
  }
};

export const obtenerSolicitudes = async (req, res) => {
  try {
    const { estado } = req.query;

    const filtros = {
      estado: estado || 'todas'
    };

    const solicitudes = await AdminService.obtenerSolicitudes(filtros);

    res.json({
      success: true,
      data: solicitudes
    });
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener las solicitudes',
      error: error.message
    });
  }
};

export const obtenerEstadisticasSolicitudes = async (req, res) => {
  try {
    const estadisticas = await AdminService.obtenerEstadisticasSolicitudes();

    res.json({
      success: true,
      data: estadisticas
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
};

export const aprobarSalon = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    const salonAprobado = await AdminService.aprobarSalon(
      parseInt(id),
      adminId
    );

    res.json({
      success: true,
      message: 'Salón aprobado exitosamente',
      data: salonAprobado
    });
  } catch (error) {
    console.error('Error al aprobar salón:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al aprobar el salón',
      error: error.message
    });
  }
};

export const rechazarSalon = async (req, res) => {
  try {
    const { id } = req.params;
    const { motivo } = req.body;
    const adminId = req.user.id;

    if (!motivo || motivo.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Debe especificar un motivo de rechazo'
      });
    }

    const salonRechazado = await AdminService.rechazarSalon(
      parseInt(id),
      adminId,
      motivo
    );

    res.json({
      success: true,
      message: 'Salón rechazado',
      data: salonRechazado
    });
  } catch (error) {
    console.error('Error al rechazar salón:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al rechazar el salón',
      error: error.message
    });
  }
};

export const solicitarCambios = async (req, res) => {
  try {
    const { id } = req.params;
    const { cambiosRequeridos } = req.body;
    const adminId = req.user.id;

    if (!cambiosRequeridos || cambiosRequeridos.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Debe especificar los cambios requeridos'
      });
    }

    const salon = await AdminService.solicitarCambios(
      parseInt(id),
      adminId,
      cambiosRequeridos
    );

    res.json({
      success: true,
      message: 'Notificación enviada al propietario',
      data: salon
    });
  } catch (error) {
    console.error('Error al solicitar cambios:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al solicitar cambios',
      error: error.message
    });
  }
};

export const marcarEnRevision = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    const salon = await AdminService.marcarEnRevision(
      parseInt(id),
      adminId
    );

    res.json({
      success: true,
      message: 'Salón marcado como en revisión',
      data: salon
    });
  } catch (error) {
    console.error('Error al marcar en revisión:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al actualizar estado',
      error: error.message
    });
  }
};

export const obtenerHistorialSalon = async (req, res) => {
  try {
    const { id } = req.params;

    const historial = await AdminService.obtenerHistorialSalon(parseInt(id));

    res.json({
      success: true,
      data: historial
    });
  } catch (error) {
    console.error('Error al obtener historial:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el historial',
      error: error.message
    });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const stats = await AdminService.getDashboardStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error al obtener estadísticas del dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas del dashboard',
      error: error.message
    });
  }
};

export const getTendenciaReservas = async (req, res) => {
  try {
    const { meses } = req.query;
    const mesesNum = meses ? parseInt(meses) : 6;

    const tendencia = await AdminService.getTendenciaReservas(mesesNum);

    res.json({
      success: true,
      data: tendencia
    });
  } catch (error) {
    console.error('Error al obtener tendencia de reservas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener tendencia de reservas',
      error: error.message
    });
  }
};

export const getTopSalones = async (req, res) => {
  try {
    const { limit } = req.query;
    const limitNum = limit ? parseInt(limit) : 5;

    const topSalones = await AdminService.getTopSalones(limitNum);

    res.json({
      success: true,
      data: topSalones
    });
  } catch (error) {
    console.error('Error al obtener top salones:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener top salones',
      error: error.message
    });
  }
};
