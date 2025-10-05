import React, { useContext } from 'react';
import { Heart } from 'lucide-react';
import { useFavoritoToggle } from './../hooks/useFavoritos';
import { AuthContext } from './../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const FavoritoButton = ({ salonId, className = '' }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { esFavorito, loading, toggle } = useFavoritoToggle(salonId);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Si no está logueado, redirigir a login
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await toggle();
    } catch (err) {
      console.error('Error al actualizar favorito:', err);
      if (err.message.includes('iniciar sesión')) {
        navigate('/login');
      }
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`p-2 rounded-full transition-all duration-200 ${
        loading ? 'opacity-50 cursor-not-allowed' : ''
      } ${
        esFavorito
          ? 'bg-red-50 text-red-600 hover:bg-red-100'
          : 'bg-white/90 text-gray-400 hover:text-red-600 hover:bg-red-50'
      } ${className}`}
      title={esFavorito ? 'Quitar de favoritos' : 'Agregar a favoritos'}
    >
      <Heart
        className={`w-5 h-5 transition-all duration-200 ${
          esFavorito ? 'fill-current' : ''
        }`}
      />
    </button>
  );
};

export default FavoritoButton;