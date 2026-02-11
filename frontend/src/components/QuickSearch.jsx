import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaMapMarkerAlt, FaUsers, FaCalendarAlt } from 'react-icons/fa';

export default function QuickSearch() {
    const navigate = useNavigate();
    const [fecha, setFecha] = useState('');
    const [ubicacion, setUbicacion] = useState('');
    const [invitados, setInvitados] = useState('');

    const handleSearch = (e) => {
        e.preventDefault();

        // Construir query params
        const params = new URLSearchParams();
        if (fecha) params.append('fecha', fecha);
        if (ubicacion) params.append('ubicacion', ubicacion);
        if (invitados) params.append('invitados', invitados);

        navigate(`/salones?${params.toString()}`);
    };



    const ubicaciones = [
        "Catamarca Capital",
        "San Fernando del Valle",
        "Valle Viejo",
        "Fray Mamerto Esquiú",
        "Otra"
    ];

    return (
        <div className="relative z-20 -mt-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 animate-in slide-in-from-bottom-5 duration-700">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center md:text-left">
                    Encuentra tu salón ideal
                </h2>

                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Fecha */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FaCalendarAlt className="text-emerald-500 group-focus-within:text-emerald-600" />
                        </div>
                        <input
                            type="date"
                            value={fecha}
                            min={new Date().toISOString().split('T')[0]}
                            onChange={(e) => setFecha(e.target.value)}
                            className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors sm:text-sm text-gray-600"
                        />
                    </div>

                    {/* Ubicación */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FaMapMarkerAlt className="text-emerald-500 group-focus-within:text-emerald-600" />
                        </div>
                        <select
                            value={ubicacion}
                            onChange={(e) => setUbicacion(e.target.value)}
                            className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors sm:text-sm appearance-none cursor-pointer"
                        >
                            <option value="">Ubicación</option>
                            {ubicaciones.map(loc => (
                                <option key={loc} value={loc}>{loc}</option>
                            ))}
                        </select>
                    </div>

                    {/* Invitados */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FaUsers className="text-emerald-500 group-focus-within:text-emerald-600" />
                        </div>
                        <input
                            type="number"
                            placeholder="Invitados"
                            min="1"
                            value={invitados}
                            onChange={(e) => setInvitados(e.target.value)}
                            className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors sm:text-sm"
                        />
                    </div>

                    {/* Botón Buscar */}
                    <button
                        type="submit"
                        className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 md:py-4 md:text-lg md:px-10 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-emerald-500/50"
                    >
                        <FaSearch className="mr-2" />
                        Buscar
                    </button>
                </form>
            </div>
        </div>
    );
}
