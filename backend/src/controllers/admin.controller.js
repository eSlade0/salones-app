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
