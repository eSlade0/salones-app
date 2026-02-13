import { useState, useEffect } from 'react';

const API_BASE_URL = 'https://apis.datos.gob.ar/georef/api';

export const useGeoref = () => {
    const [departamentos, setDepartamentos] = useState([]);
    const [localidades, setLocalidades] = useState([]);
    const [loadingDepartamentos, setLoadingDepartamentos] = useState(false);
    const [loadingLocalidades, setLoadingLocalidades] = useState(false);
    const [error, setError] = useState(null);

    // Obtener departamentos de Catamarca
    const getDepartamentos = async () => {
        try {
            setLoadingDepartamentos(true);
            setError(null);

            const response = await fetch(
                `${API_BASE_URL}/departamentos?provincia=catamarca&max=100&orden=nombre`
            );

            if (!response.ok) throw new Error('Error al cargar departamentos');

            const data = await response.json();
            setDepartamentos(data.departamentos || []);
        } catch (err) {
            console.error('Error fetching departamentos:', err);
            setError('No se pudieron cargar los departamentos');
        } finally {
            setLoadingDepartamentos(false);
        }
    };

    // Obtener localidades por nombre de departamento
    const getLocalidades = async (departamentoNombre) => {
        if (!departamentoNombre) {
            setLocalidades([]);
            return;
        }

        try {
            setLoadingLocalidades(true);

            // GeoRef permite filtrar por nombre de departamento
            const response = await fetch(
                `${API_BASE_URL}/localidades?provincia=catamarca&departamento=${encodeURIComponent(departamentoNombre)}&max=100&orden=nombre`
            );

            if (!response.ok) throw new Error('Error al cargar localidades');

            const data = await response.json();
            setLocalidades(data.localidades || []);
        } catch (err) {
            console.error('Error fetching localidades:', err);
            // No seteamos error global para no bloquear la UI, pero logueamos
        } finally {
            setLoadingLocalidades(false);
        }
    };

    // Cargar departamentos al iniciar
    useEffect(() => {
        getDepartamentos();
    }, []);

    return {
        departamentos,
        localidades,
        loadingDepartamentos,
        loadingLocalidades,
        error,
        getDepartamentos,
        getLocalidades
    };
};
