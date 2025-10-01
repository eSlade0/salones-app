import React, { useState } from 'react';
import ReservationCard from './ReservationCard';

const ReservationsTab = ({ reservas }) => {
  const [filtroEstado, setFiltroEstado] = useState('todas');

  // Filtrar reservas por estado
  const reservasFiltradas = filtroEstado === 'todas' 
    ? reservas 
    : reservas.filter(r => r.estado === filtroEstado);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Mis Reservas</h2>
        <div className="flex items-center space-x-4">
          <select 
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="todas">Todas las reservas</option>
            <option value="pendiente">Pendientes</option>
            <option value="confirmada">Confirmadas</option>
            <option value="completada">Completadas</option>
            <option value="cancelada">Canceladas</option>
          </select>
        </div>
      </div>

      {reservasFiltradas.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">
            {filtroEstado === 'todas' 
              ? 'No tienes reservas aún' 
              : `No tienes reservas ${filtroEstado}s`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservasFiltradas.map((reserva) => (
            <ReservationCard key={reserva.id} reserva={reserva} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ReservationsTab;