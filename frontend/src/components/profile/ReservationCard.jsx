import React, { useState } from 'react';
import { Calendar, Clock, MapPin, DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ResenaModal from './ResenaModal';
import { useResenaForm, usePuedeResenar, useResenaUsuario } from '../../hooks/useResenas';

const ReservationCard = ({ reserva }) => {
  const navigate = useNavigate();
  const [showResenaModal, setShowResenaModal] = useState(false);
  
  // Hooks de reseñas
  const { puedeResenar, yaReseno } = usePuedeResenar(reserva.salon_id);
  const { resena: resenaExistente, refetch: refetchResena } = useResenaUsuario(reserva.salon_id);
  const { crearResena, actualizarResena, submitting } = useResenaForm(reserva.salon_id);

  // Formatear fecha
  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-AR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Formatear hora
  const formatearHora = (hora) => {
    if (!hora) return '';
    return hora.slice(0, 5); // "HH:MM"
  };

  // Formatear dirección
  const formatearDireccion = () => {
    const partes = [];
    if (reserva.salon_direccion) partes.push(reserva.salon_direccion);
    if (reserva.localidad) partes.push(reserva.localidad);
    if (reserva.provincia) partes.push(reserva.provincia);
    return partes.join(', ') || 'Dirección no disponible';
  };

  // Obtener badge de estado
  const getEstadoBadge = (estado) => {
    const styles = {
      'pendiente': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'confirmada': 'bg-green-100 text-green-800 border-green-200',
      'completada': 'bg-blue-100 text-blue-800 border-blue-200',
      'cancelada': 'bg-red-100 text-red-800 border-red-200'
    };
   
    const nombres = {
      'pendiente': 'Pendiente',
      'confirmada': 'Confirmada',
      'completada': 'Completada',
      'cancelada': 'Cancelada'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${styles[estado] || 'bg-gray-100 text-gray-800'}`}>
        {nombres[estado] || estado}
      </span>
    );
  };

  // Obtener imagen del salón
  const getImagenSalon = () => {
    if (reserva.imagen_principal) {
      if (reserva.imagen_principal.startsWith('http')) {
        return reserva.imagen_principal;
      }
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      return `${API_BASE}/uploads/salones/${reserva.imagen_principal}`;
    }
    return 'https://images.unsplash.com/photo-1519167758481-83f29da8a1c4?w=400';
  };

  // Manejar envío de reseña
  const handleSubmitResena = async (resenaData) => {
    try {
      if (resenaExistente) {
        await actualizarResena(resenaExistente.id, resenaData);
      } else {
        await crearResena(resenaData);
      }
      setShowResenaModal(false);
      refetchResena();
      // Opcional: Mostrar mensaje de éxito
      alert(resenaExistente ? 'Reseña actualizada exitosamente' : 'Reseña publicada exitosamente');
    } catch (error) {
      alert(error.message);
    }
  };

  // Botones de acción según el estado
  const getActionButtons = (estado) => {
    if (estado === 'pendiente') {
      return (
        <div className="flex gap-2">
          <button 
            onClick={() => navigate(`/salones/${reserva.salon_id}`)}
            className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
          >
            Ver Salón
          </button>
          <button className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors text-sm">
            Cancelar
          </button>
        </div>
      );
    } else if (estado === 'confirmada') {
      return (
        <div className="flex gap-2">
          <button 
            onClick={() => navigate(`/salones/${reserva.salon_id}`)}
            className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
          >
            Ver Salón
          </button>
          <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm">
            Contactar
          </button>
        </div>
      );
    } else if (estado === 'completada') {
      return (
        <div className="flex gap-2">
          <button 
            onClick={() => navigate(`/salones/${reserva.salon_id}`)}
            className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
          >
            Ver Salón
          </button>
          {puedeResenar && !yaReseno ? (
            <button 
              onClick={() => setShowResenaModal(true)}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm"
              disabled={submitting}
            >
              Escribir Reseña
            </button>
          ) : yaReseno ? (
            <button 
              onClick={() => setShowResenaModal(true)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              disabled={submitting}
            >
              Ver/Editar Reseña
            </button>
          ) : null}
        </div>
      );
    } else {
      // cancelada
      return (
        <button 
          onClick={() => navigate(`/salones/${reserva.salon_id}`)}
          className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
        >
          Ver Salón
        </button>
      );
    }
  };

  return (
    <>
      <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
        <div className="flex items-start space-x-4">
          <img
            src={getImagenSalon()}
            alt={reserva.salon_nombre}
            className="w-24 h-20 object-cover rounded-lg"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1519167758481-83f29da8a1c4?w=400';
            }}
          />
         
          <div className="flex-1">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {reserva.salon_nombre}
                </h3>
                {getEstadoBadge(reserva.estado)}
              </div>
              <div className="text-right">
                <div className="flex items-center text-2xl font-bold text-emerald-600">
                  <DollarSign className="w-5 h-5" />
                  {parseFloat(reserva.precio_total).toLocaleString('es-AR')}
                </div>
              </div>
            </div>
           
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600 mb-3">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 flex-shrink-0" />
                <span>{formatearFecha(reserva.fecha_evento)}</span>
              </div>
              
              {reserva.hora_inicio && (
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span>
                    {formatearHora(reserva.hora_inicio)}
                    {reserva.hora_fin && ` - ${formatearHora(reserva.hora_fin)}`}
                  </span>
                </div>
              )}
            </div>
           
            <div className="flex items-start space-x-2 text-sm text-gray-600 mb-4">
              <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{formatearDireccion()}</span>
            </div>
           
            <div className="flex items-center justify-end">
              {getActionButtons(reserva.estado)}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de reseña */}
      <ResenaModal
        isOpen={showResenaModal}
        onClose={() => setShowResenaModal(false)}
        onSubmit={handleSubmitResena}
        resenaExistente={resenaExistente}
        salonNombre={reserva.salon_nombre}
      />
    </>
  );
};

export default ReservationCard;