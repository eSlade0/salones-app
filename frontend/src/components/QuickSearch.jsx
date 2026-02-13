import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaMapMarkerAlt, FaUsers, FaCalendarAlt } from 'react-icons/fa';

import { useGeoref } from '../hooks/useGeoref';

export default function QuickSearch() {
    const navigate = useNavigate();
    const [fecha, setFecha] = useState('');
    const [departamento, setDepartamento] = useState('');
    const [localidad, setLocalidad] = useState('');
    const [invitados, setInvitados] = useState('');

    const { departamentos, localidades, getLocalidades } = useGeoref();

    const handleSearch = (e) => {
        e.preventDefault();

        // Construir query params
        const params = new URLSearchParams();
        if (fecha) params.append('fecha', fecha);
        if (departamento) params.append('departamento', departamento);
        if (localidad) params.append('localidad', localidad);
        if (invitados) params.append('invitados', invitados);

        navigate(`/salones?${params.toString()}`);
    };

    const handleDepartamentoChange = (e) => {
        const d = e.target.value;
        setDepartamento(d);
        setLocalidad('');
        getLocalidades(d); // Cargar localidades
    };

    return (
        <div className="relative z-20 -mt-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 animate-in slide-in-from-bottom-5 duration-700">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center md:text-left">
                    Encuentra tu salón ideal
                </h2>

                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-5 gap-4">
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

                    {/* Departamento */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FaMapMarkerAlt className="text-emerald-500 group-focus-within:text-emerald-600" />
                        </div>
                        <select
                            value={departamento}
                            onChange={handleDepartamentoChange}
                            className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors sm:text-sm appearance-none cursor-pointer"
                        >
                            <option value="">Departamento</option>
                            {departamentos.map(d => (
                                <option key={d.id} value={d.nombre}>{d.nombre}</option>
                            ))}
                        </select>
                    </div>

                    {/* Localidad */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FaMapMarkerAlt className="text-emerald-500 group-focus-within:text-emerald-600" />
                        </div>
                        <select
                            value={localidad}
                            onChange={(e) => setLocalidad(e.target.value)}
                            disabled={!departamento}
                            className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors sm:text-sm appearance-none cursor-pointer disabled:bg-gray-100 disabled:text-gray-400"
                        >
                            <option value="">Localidad</option>
                            {localidades.map(l => (
                                <option key={l.id} value={l.nombre}>{l.nombre}</option>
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
