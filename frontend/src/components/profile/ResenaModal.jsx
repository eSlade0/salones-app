import React, { useState, useEffect } from 'react';
import { X, Star } from 'lucide-react';

const ResenaModal = ({ isOpen, onClose, onSubmit, resenaExistente, salonNombre }) => {
  const [puntuacion, setPuntuacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [hoverStar, setHoverStar] = useState(0);
  const [errors, setErrors] = useState({});

  // Cargar datos si es edición
  useEffect(() => {
    if (resenaExistente) {
      setPuntuacion(resenaExistente.puntuacion);
      setComentario(resenaExistente.comentario || '');
    } else {
      setPuntuacion(5);
      setComentario('');
    }
    setErrors({});
  }, [resenaExistente, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validaciones
    const newErrors = {};
    if (!puntuacion || puntuacion < 1 || puntuacion > 5) {
      newErrors.puntuacion = 'Debes seleccionar una puntuación';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit({ puntuacion, comentario });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {resenaExistente ? 'Editar Reseña' : 'Escribir Reseña'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Nombre del salón */}
          <div>
            <p className="text-sm text-gray-600">
              Reseñando: <span className="font-semibold text-gray-900">{salonNombre}</span>
            </p>
          </div>

          {/* Puntuación */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Puntuación *
            </label>
            <div className="flex items-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setPuntuacion(star)}
                  onMouseEnter={() => setHoverStar(star)}
                  onMouseLeave={() => setHoverStar(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= (hoverStar || puntuacion)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-3 text-sm text-gray-600">
                {puntuacion} {puntuacion === 1 ? 'estrella' : 'estrellas'}
              </span>
            </div>
            {errors.puntuacion && (
              <p className="mt-1 text-sm text-red-600">{errors.puntuacion}</p>
            )}
          </div>

          {/* Comentario */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comentario (opcional)
            </label>
            <textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              rows={4}
              maxLength={500}
              placeholder="Cuéntanos sobre tu experiencia en este salón..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
            />
            <p className="mt-1 text-sm text-gray-500">
              {comentario.length}/500 caracteres
            </p>
          </div>

          {/* Botones */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              {resenaExistente ? 'Actualizar Reseña' : 'Publicar Reseña'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResenaModal;