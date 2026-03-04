import React, { useState } from 'react';
import { FaStar, FaUser, FaFlag } from 'react-icons/fa';
import { useResenasSalon, useEstadisticasResenas } from '../../hooks/useResenas';
import ReportModal from '../ReportModal';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../hooks/useToast';
import Toast from '../Toast';

export default function Resenas({ salonId }) {
  const { resenas, loading, error } = useResenasSalon(salonId);
  const { estadisticas } = useEstadisticasResenas(salonId);
  const [reporteModalOpen, setReporteModalOpen] = useState(false);
  const [reporteSeleccionado, setReporteSeleccionado] = useState(null);
  const { user } = useAuth();
  const { toast, showToast, hideToast } = useToast();

  // Renderizar estrellas
  const renderEstrellas = (puntuacion, size = 'text-base') => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <FaStar
            key={star}
            className={`${size} ${
              star <= puntuacion ? 'text-yellow-500' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  // Formatear fecha
  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <section className="mb-6">
        <h2 className="text-2xl font-semibold mb-4">Reseñas</h2>
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mb-6">
        <h2 className="text-2xl font-semibold mb-4">Reseñas</h2>
        <div className="text-center py-4 text-red-600">
          Error al cargar las reseñas
        </div>
      </section>
    );
  }

  const rating = estadisticas?.promedioPuntuacion || 0;
  const total = estadisticas?.totalResenas || 0;
  const stars = Math.round(rating);

  return (
    <section className="mb-6">
      <h2 className="text-2xl font-semibold mb-4">Reseñas</h2>

      {/* Rating general */}
      <div className="flex items-center gap-4 mb-4">
        <span className="text-4xl font-bold">{rating.toFixed(1)}</span>
        <div className="flex flex-col">
          {renderEstrellas(stars)}
          <span className="text-gray-600 text-sm">
            {total} {total === 1 ? 'reseña' : 'reseñas'} en total
          </span>
        </div>
      </div>

      {/* Distribución de estrellas (opcional) */}
      {estadisticas && estadisticas.totalResenas > 0 && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = estadisticas.distribucion[star] || 0;
              const porcentaje = estadisticas.totalResenas > 0 
                ? (count / estadisticas.totalResenas) * 100 
                : 0;

              return (
                <div key={star} className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700 w-12">{star} ★</span>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-500 transition-all duration-300"
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-8 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lista de reseñas */}
      <div className="space-y-4">
        {resenas.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-600">
              Aún no hay reseñas para este salón.
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Sé el primero en compartir tu experiencia
            </p>
          </div>
        ) : (
          resenas.map((resena) => (
            <div key={resena.id} className="p-4 border rounded-lg shadow-sm hover:shadow-md transition-shadow">
              {/* Header de la reseña */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                    {resena.usuario_avatar ? (
                      <img
                        src={resena.usuario_avatar}
                        alt={`${resena.usuario_nombre} ${resena.usuario_apellido}`}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <FaUser className="text-emerald-600" />
                    )}
                  </div>

                  {/* Nombre */}
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {resena.usuario_nombre} {resena.usuario_apellido}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {formatearFecha(resena.created_at)}
                    </span>
                  </div>
                </div>

                {/* Acciones e Estrellas */}
                <div className="flex flex-col items-end space-y-2">
                  {renderEstrellas(resena.puntuacion, 'text-sm')}
                  {user && user.id !== resena.usuario_id && (
                    <button 
                      onClick={() => {
                          setReporteSeleccionado(resena);
                          setReporteModalOpen(true);
                      }}
                      className="text-gray-400 hover:text-red-500 transition-colors flex items-center justify-center p-1 rounded-full hover:bg-red-50"
                      title="Reportar reseña"
                    >
                      <FaFlag className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Comentario */}
              {resena.comentario && (
                <p className="text-gray-700 mt-2 leading-relaxed">
                  {resena.comentario}
                </p>
              )}
            </div>
          ))
        )}
      </div>
      {reporteSeleccionado && (
        <ReportModal
          isOpen={reporteModalOpen}
          onClose={() => {
            setReporteModalOpen(false);
            setReporteSeleccionado(null);
          }}
          onSuccess={(msg) => showToast(msg, 'success')}
          resenaId={reporteSeleccionado.id}
          reportadoId={reporteSeleccionado.usuario_id}
          tipoReporteGlobal="resena"
        />
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </section>
  );
}