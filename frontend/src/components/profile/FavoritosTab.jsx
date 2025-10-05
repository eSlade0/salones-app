import React from 'react';
import { useFavoritos } from '../../hooks/useFavoritos';
import SalonCard from '../SalonCard';
import EmptyState from './EmptyState';
import { Heart, Trash2 } from 'lucide-react';

const FavoritosTab = () => {
  const { favoritos, loading, error, eliminarFavorito } = useFavoritos();

  const handleEliminar = async (salonId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este salón de favoritos?')) {
      try {
        await eliminarFavorito(salonId);
      } catch (err) {
        console.error('Error al eliminar favorito:', err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error: {error}</p>
      </div>
    );
  }

  if (favoritos.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Tus Favoritos"
        description="Los salones que guardes como favoritos aparecerán aquí. Haz clic en el corazón de cualquier salón para guardarlo."
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Mis Favoritos ({favoritos.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {favoritos.map((favorito) => {
          // Adaptar el objeto para que funcione con SalonCard
          const salonAdaptado = {
            id: favorito.salon_id,
            nombre: favorito.nombre,
            direccion: favorito.direccion,
            ubicacion: `${favorito.localidad || ''}, ${favorito.departamento || ''}, ${favorito.provincia || ''}`.replace(/^,\s*|,\s*$/g, ''),
            capacidad: favorito.capacidad,
            precio: favorito.precio_base,
            precio_desde: favorito.precio_base,
            disponible: true,
            rating: parseFloat(favorito.rating) || 0,
            imagen: favorito.imagen_principal,
            fotos: favorito.fotos || []
          };

          return (
            <div key={favorito.favorito_id} className="relative group">
              <SalonCard salon={salonAdaptado} />
              
              {/* Botón para eliminar de favoritos */}
              <button
                onClick={() => handleEliminar(favorito.salon_id)}
                className="absolute top-2 left-2 bg-white/90 hover:bg-red-50 text-red-600 rounded-full p-2 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                title="Eliminar de favoritos"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              {/* Fecha de agregado */}
              <div className="absolute bottom-2 right-2 bg-white/90 px-2 py-1 rounded-full text-xs text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                Agregado {new Date(favorito.fecha_agregado).toLocaleDateString('es-AR')}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FavoritosTab;