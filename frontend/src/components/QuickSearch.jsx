import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaUsers, FaCalendarAlt } from 'react-icons/fa';

export default function QuickSearch() {
    const navigate = useNavigate();
    const [fecha, setFecha] = useState('');
    const [capacidad, setCapacidad] = useState('');
    const [precioMax, setPrecioMax] = useState(500000);

    const handleSearch = (e) => {
        e.preventDefault();

        // Construir query params
        const params = new URLSearchParams();
        if (fecha) params.append('fecha', fecha);
        if (capacidad) params.append('capacidad', capacidad);
        if (precioMax && precioMax < 500000) params.append('precioMax', precioMax);

        navigate(`/salones?${params.toString()}`);
    };

    return (
        <div className="relative z-20 -mt-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 animate-in slide-in-from-bottom-5 duration-700">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center md:text-left">
                    Encuentra tu salón ideal
                </h2>

                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    {/* Fecha */}
                    <div className="relative group flex flex-col">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Fecha del Evento</label>
                        <div className="relative">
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
                    </div>

                    {/* Capacidad */}
                    <div className="relative group flex flex-col">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Cantidad de Personas</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaUsers className="text-emerald-500 group-focus-within:text-emerald-600" />
                            </div>
                            <select
                                value={capacidad}
                                onChange={(e) => setCapacidad(e.target.value)}
                                className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors sm:text-sm appearance-none cursor-pointer"
                            >
                                <option value="">Cualquier capacidad</option>
                                <option value="Hasta 50 personas">Hasta 50 personas</option>
                                <option value="50 - 100 personas">50 - 100 personas</option>
                                <option value="100 - 200 personas">100 - 200 personas</option>
                                <option value="Más de 200 personas">Más de 200 personas</option>
                            </select>
                        </div>
                    </div>

                    {/* Precio Máximo */}
                    <div className="relative group flex flex-col mb-[2px]">
                        <div className="flex justify-between items-center mb-[-2px]">
                            <label className="block text-sm font-medium text-gray-700">Precio Máximo</label>
                            <span className="text-sm font-semibold text-emerald-600">
                                ${precioMax.toLocaleString()}
                            </span>
                        </div>
                        <input
                            type="range"
                            min="50000"
                            max="500000"
                            step="10000"
                            value={precioMax}
                            onChange={(e) => setPrecioMax(Number(e.target.value))}
                            className="w-full bg-gray-200 accent-emerald-600 h-2 rounded-lg appearance-none cursor-pointer mb-5 mt-4"
                        />
                    </div>

                    {/* Botón Buscar */}
                    <div className="flex flex-col">
                        <button
                            type="submit"
                            className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-emerald-500/50"
                        >
                            <FaSearch className="mr-2" />
                            Buscar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
