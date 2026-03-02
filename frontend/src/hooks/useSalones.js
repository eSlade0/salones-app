import { useState, useEffect } from 'react';
import { salonesApi } from '../api/salonesApi';

export const useSalones = (filtrosIniciales = {}, autoLoad = true) => {
  const [salones, setSalones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarSalones = async (filtros = filtrosIniciales) => {
    try {
      setLoading(true);
      setError(null);

      // Convertir filtros del formato de tu componente al formato de la API
      const filtrosAPI = {
        departamento: filtros.departamento || null,
        localidad: filtros.localidad && filtros.localidad !== 'Todas las localidades' ? filtros.localidad : null,
        precioMax: filtros.precioMax,
        servicios: filtros.servicios,
        fecha: filtros.fecha || null,
        ordenar: filtros.ordenar || 'recientes'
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

      console.log('🔍 Filtros enviados a la API:', filtrosAPI);

      const data = await salonesApi.getSalones(filtrosAPI);

      // Transformar los datos de la DB al formato que espera tu componente
      const salonesTransformados = data.map(salon => {
        // Obtener la imagen desde salon.fotos
        let imagenUrl = `https://picsum.photos/400/250?random=${salon.id}`; // fallback

        if (salon.fotos && salon.fotos.length > 0) {
          // Buscar la foto principal primero
          const fotoPrincipal = salon.fotos.find(foto => foto.es_principal);
          const fotoAUsar = fotoPrincipal || salon.fotos[0];

          // Verificar si la URL ya es completa o solo es el nombre del archivo
          if (fotoAUsar.url.startsWith('http')) {
            imagenUrl = fotoAUsar.url;
          } else {
            imagenUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}${fotoAUsar.url}`;
          }
        }

        return {
          id: salon.id,
          nombre: salon.nombre,
          ubicacion: `${salon.localidad}, ${salon.departamento}`,
          capacidad: salon.capacidad,
          precio: salon.precio_base,
          precio_base: salon.precio_base,
          servicios: salon.servicios || [],
          imagen: imagenUrl,
          fotos: salon.fotos || [],
          disponible: true,
          rating: Number(salon.calificacion_promedio) || 0,
          calificacion_promedio: Number(salon.calificacion_promedio) || 0,
          total_resenas: Number(salon.total_resenas) || 0,
          coordenadas: salon.lat && salon.lng ? [parseFloat(salon.lat), parseFloat(salon.lng)] : null,
          descripcion: salon.descripcion,
          direccion: salon.direccion,
          provincia: salon.provincia,
          departamento: salon.departamento,
          localidad: salon.localidad,
          lat: salon.lat,
          lng: salon.lng,
          tiene_descuentos: salon.tiene_descuentos || false
        };
      });

      console.log('✅ Salones cargados:', salonesTransformados.length);
      setSalones(salonesTransformados);
    } catch (err) {
      console.error('❌ Error al cargar salones:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoLoad) {
      cargarSalones();
    }
  }, []);

  return {
    salones,
    loading,
    error,
    cargarSalones,
    refetch: () => cargarSalones()
  };
};