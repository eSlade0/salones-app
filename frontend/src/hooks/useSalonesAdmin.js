// src/hooks/useSalonesAdmin.js
import { useState, useEffect, useCallback } from 'react';
import { usuariosApi } from '../api/usuariosApi';

export const useSalonesAdmin = (filtros = {}) => {
    const [salones, setSalones] = useState([]);
    const [propietariosUnicos, setPropietariosUnicos] = useState(['Todos']);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchSalones = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await usuariosApi.getSalones(filtros);
            const salonesData = response.data || [];

            setSalones(salonesData);

            // Extraer propietarios únicos
            const propietarios = ['Todos', ...new Set(salonesData.map(s => s.propietario))];
            setPropietariosUnicos(propietarios);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching salones:', err);
        } finally {
            setLoading(false);
        }
    }, [filtros.busqueda, filtros.estado, filtros.propietario, filtros.capacidad]);

    useEffect(() => {
        fetchSalones();
    }, [fetchSalones]);

    const toggleSalonStatus = useCallback(async (salonId, estado) => {
        await usuariosApi.toggleSalonStatus(salonId, estado);
        await fetchSalones();
    }, [fetchSalones]);

    const deleteSalon = useCallback(async (salonId) => {
        await usuariosApi.deleteSalon(salonId);
        await fetchSalones();
    }, [fetchSalones]);

    const exportarReporte = useCallback(async () => {
        try {
            await usuariosApi.exportarSalones(filtros);
        } catch (err) {
            console.error('Error al exportar reporte:', err);
            throw err;
        }
    }, [filtros]);

    return {
        salones,
        propietariosUnicos,
        loading,
        error,
        refresh: fetchSalones,
        toggleSalonStatus,
        deleteSalon,
        exportarReporte
    };
};
