import React from 'react';
import ReservationCard from './ReservationCard';

const ReservationsTab = ({ reservas }) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Mis Reservas</h2>
        <div className="flex items-center space-x-4">
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option>Todas las reservas</option>
            <option>Pendientes</option>
            <option>Confirmadas</option>
            <option>Completadas</option>
          </select>
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            + Nueva Reserva
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {reservas.map((reserva) => (
          <ReservationCard key={reserva.id} reserva={reserva} />
        ))}
      </div>
    </div>
  );
};

export default ReservationsTab;