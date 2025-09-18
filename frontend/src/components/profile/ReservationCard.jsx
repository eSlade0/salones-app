import React from 'react';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';

const ReservationCard = ({ reserva }) => {
  const getEstadoBadge = (estado) => {
    const styles = {
      'Pendiente': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Confirmada': 'bg-green-100 text-green-800 border-green-200',
      'Completada': 'bg-blue-100 text-blue-800 border-blue-200'
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${styles[estado] || 'bg-gray-100 text-gray-800'}`}>
        {estado}
      </span>
    );
  };

  const getActionButtons = (estado) => {
    if (estado === 'Pendiente') {
      return (
        <div className="flex gap-2">
          <button className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
            Ver Detalles
          </button>
          <button className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
            Cancelar
          </button>
        </div>
      );
    } else if (estado === 'Confirmada') {
      return (
        <div className="flex gap-2">
          <button className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
            Ver Detalles
          </button>
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            Contactar
          </button>
        </div>
      );
    } else {
      return (
        <div className="flex gap-2">
          <button className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
            Ver Detalles
          </button>
          <button className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors">
            Escribir Reseña
          </button>
        </div>
      );
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start space-x-4">
        <img
          src={reserva.imagen}
          alt={reserva.nombre}
          className="w-24 h-20 object-cover rounded-lg"
        />
        
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {reserva.nombre}
              </h3>
              {getEstadoBadge(reserva.estado)}
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">{reserva.precio}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>{reserva.fecha}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>{reserva.hora}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>{reserva.capacidad}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 mt-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4" />
            <span>{reserva.direccion}</span>
          </div>
          
          <div className="flex items-center justify-end mt-4">
            {getActionButtons(reserva.estado)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationCard;