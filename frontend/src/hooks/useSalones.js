import { useState, useEffect } from 'react';
import { salonesApi } from '../api/salonesApi';

export const useSalones = (filtrosIniciales = {}) => {
  const [salones, setSalones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarSalones = async (filtros = filtrosIniciales) => {
    try {
      setLoading(true);
      setError(null);
      
      // Convertir filtros del formato de tu componente al formato de la API
      const filtrosAPI = {
        localidad: filtros.localidad !== 'Todas las localidades' ? filtros.localidad : null,
        precioMax: filtros.precioMax,
        servicios: filtros.servicios,
      };

      // Convertir capacidad del formato de select a números
      if (filtros.capacidad) {
        if (filtros.capacidad === "Hasta 50 personas") {
          filtrosAPI.capacidadMax = 50;
        } else if (filtros.capacidad === "50 - 100 personas") {
          filtrosAPI.capacidadMin = 51;
          filtrosAPI.capacidadMax = 100;
        } else if (filtros.capacidad === "100 - 200 personas") {
          filtrosAPI.capacidadMin = 101;
          filtrosAPI.capacidadMax = 200;
        } else if (filtros.capacidad === "Más de 200 personas") {
          filtrosAPI.capacidadMin = 201;
        }
      }

      const data = await salonesApi.getSalones(filtrosAPI);
      
      // Transformar los datos de la DB al formato que espera tu componente
      const salonesTransformados = data.map(salon => ({
        id: salon.id,
        nombre: salon.nombre,
        ubicacion: `${salon.localidad}, ${salon.departamento}`,
        capacidad: salon.capacidad,
        precio: salon.precio_base,
        servicios: salon.servicios || [], // Esto lo podrías manejar en otra tabla
        imagen: salon.imagen || `https://picsum.photos/400/250?random=${salon.id}`,
        rating: salon.rating || 4.5, // Esto lo podrías manejar en otra tabla
        coordenadas: [salon.lat, salon.lng],
        descripcion: salon.descripcion,
        direccion: salon.direccion,
        provincia: salon.provincia,
        departamento: salon.departamento,
        localidad: salon.localidad
      }));

      setSalones(salonesTransformados);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarSalones();
  }, []);

  return {
    salones,
    loading,
    error,
    cargarSalones,
    refetch: () => cargarSalones()
  };
};