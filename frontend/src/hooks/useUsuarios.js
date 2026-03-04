// src/hooks/useUsuarios.js
import { useState, useEffect, useCallback } from 'react';
import { usuariosApi } from '../api/usuariosApi';

export const useUsuarios = (filtros = {}) => {
  const [usuarios, setUsuarios] = useState([]);
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    activos: 0,
    suspendidos: 0,
    clientes: 0,
    propietarios: 0
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsuarios = useCallback(async (currentFiltros = {}, page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const response = await usuariosApi.getUsuarios({ ...currentFiltros, page });
      setUsuarios(response.data || []);
      setPagination(response.pagination || { page, limit: 10, total: 0, pages: 0 });
    } catch (err) {
      setError(err.message);
      console.error('Error fetching usuarios:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchEstadisticas = useCallback(async () => {
    try {
      const response = await usuariosApi.getEstadisticas();
      setEstadisticas(response.data || {});
    } catch (err) {
      console.error('Error fetching estadísticas:', err);
    }
  }, []);

  // Fetch inicial y cuando cambien los filtros - resetea a página 1
  useEffect(() => {
    fetchUsuarios(filtros, 1);
    fetchEstadisticas();
  }, [filtros, fetchUsuarios, fetchEstadisticas]);

  const toggleUserStatus = useCallback(async (userId, newStatus) => {
    await usuariosApi.toggleUserStatus(userId, newStatus);
    // Refrescar lista después de cambio, manteniendo página actual
    await fetchUsuarios(filtros, pagination.page);
    await fetchEstadisticas();
  }, [fetchUsuarios, fetchEstadisticas, filtros, pagination.page]);

  const deleteUsuario = useCallback(async (userId) => {
    await usuariosApi.deleteUsuario(userId);
    // Refrescar lista después de eliminación, manteniendo página actual
    await fetchUsuarios(filtros, pagination.page);
    await fetchEstadisticas();
  }, [fetchUsuarios, fetchEstadisticas, filtros, pagination.page]);

  const changeUserRole = useCallback(async (userId, newRole) => {
    await usuariosApi.changeRole(userId, newRole);
    // Refrescar lista después de cambio de rol, manteniendo página actual
    await fetchUsuarios(filtros, pagination.page);
    await fetchEstadisticas();
  }, [fetchUsuarios, fetchEstadisticas, filtros, pagination.page]);

  const goToPage = useCallback((page) => {
    if (page >= 1 && page <= pagination.pages) {
      fetchUsuarios(filtros, page);
    }
  }, [fetchUsuarios, filtros, pagination.pages]);

  const exportarReporte = useCallback(async () => {
    try {
      await usuariosApi.exportarUsuarios(filtros);
    } catch (err) {
      console.error('Error al exportar reporte:', err);
      throw err;
    }
  }, [filtros]);

  return {
    usuarios,
    estadisticas,
    pagination,
    loading,
    error,
    refresh: fetchUsuarios,
    toggleUserStatus,
    deleteUsuario,
    goToPage,
    changeUserRole,
    exportarReporte
  };
};
