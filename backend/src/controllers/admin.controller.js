// src/controllers/admin.controller.js
import { AdminService } from "../services/admin.service.js";
import {
  pdfService,
  generarReporteUsuariosPDF,
  generarReporteSalonesPDF,
  generarReporteDashboardAdminPDF
} from "../services/pdf.service.js";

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

export const exportarUsuariosPdf = async (req, res) => {
  try {
    const { estado, tipo, search } = req.query;
    const filters = {
      estado: estado || 'todos',
      tipo: tipo || 'todos',
      search: search || '',
      page: 1,
      limit: 1000 // Obtener hasta 1000 usuarios para el reporte
    };

    const result = await AdminService.getUsuarios(filters);

    if (!result || !result.data) {
      return res.status(404).json({ success: false, error: 'No se encontraron usuarios para exportar' });
    }

    await generarReporteUsuariosPDF(result.data, res, filters);
  } catch (error) {
    console.error('Error al exportar usuarios:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: 'Error al generar el reporte PDF' });
    }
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

export const exportarSalonesPdf = async (req, res) => {
  try {
    const { busqueda, estado, propietario, capacidad } = req.query;

    const filtros = {
      busqueda: busqueda || '',
      estado: estado || 'Todos',
      propietario: propietario || 'Todos',
      capacidad: capacidad || 'Todos'
    };

    const salones = await AdminService.getSalones(filtros);

    if (!salones || salones.length === 0) {
      return res.status(404).json({ success: false, error: 'No se encontraron salones para exportar' });
    }

    await generarReporteSalonesPDF(salones, res, filtros);
  } catch (error) {
    console.error('Error al exportar salones:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: 'Error al generar el reporte PDF' });
    }
  }
};

export const toggleSalonStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    // Mapear el estado a lo que acepta la BD. Si ya se envía 'aprobado', 'rechazado', usar eso directo.
    let nuevoEstado = estado;
    if (estado === 'Activo') nuevoEstado = 'aprobado';
    else if (estado === 'Pendiente') nuevoEstado = 'pendiente';
    else if (estado === 'Inactivo') nuevoEstado = 'rechazado';

    const salon = await AdminService.toggleSalonStatus(id, nuevoEstado);

    if (!salon) {
      return res.status(404).json({ success: false, error: 'Salón no encontrado' });
    }

    res.json({ success: true, message: 'Estado del salón actualizado', data: salon });
  } catch (error) {
    console.error('Error en toggleSalonStatus:', error);
    res.status(500).json({ success: false, error: 'Error al cambiar estado del salón' });
  }
};

export const deleteSalon = async (req, res) => {
  try {
    const { id } = req.params;
    const salon = await AdminService.deleteSalon(id);

    if (!salon) {
      return res.status(404).json({ success: false, error: 'Salón no encontrado' });
    }

    res.json({ success: true, message: 'Salón eliminado correctamente' });
  } catch (error) {
    console.error('Error en deleteSalon:', error);
    res.status(500).json({ success: false, error: 'Error al eliminar el salón' });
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
    const { meses } = req.query;
    const mesesNum = meses ? parseInt(meses) : 1;
    const stats = await AdminService.getDashboardStats(mesesNum);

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

export const exportarDashboardPdf = async (req, res) => {
  try {
    const { meses } = req.query;
    const mesesNum = meses ? parseInt(meses) : 1;

    // Obtener los datos necesarios
    const [stats, tendencia, topSalones] = await Promise.all([
      AdminService.getDashboardStats(mesesNum),
      AdminService.getTendenciaReservas(mesesNum),
      AdminService.getTopSalones(5)
    ]);

    // Generar el PDF
    await generarReporteDashboardAdminPDF(stats, tendencia, topSalones, mesesNum, res);
  } catch (error) {
    console.error('Error al exportar dashboard:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: 'Error al generar el reporte PDF' });
    }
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
