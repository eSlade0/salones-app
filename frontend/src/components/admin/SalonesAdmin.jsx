import React, { useState, useMemo } from 'react';
import {
  Search, Building2, Eye, XCircle, Trash2, Edit,
  Users, MapPin, DollarSign, Calendar, Loader
} from 'lucide-react';
import { useSalonesAdmin } from '../../hooks/useSalonesAdmin';

const SalonesAdmin = () => {
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroPropietario, setFiltroPropietario] = useState("Todos");
  const [filtroCapacidad, setFiltroCapacidad] = useState("Todos");
  const [modal, setModal] = useState(null);

  // Crear objeto de filtros memoizado
  const filtros = useMemo(() => ({
    busqueda,
    estado: filtroEstado,
    propietario: filtroPropietario,
    capacidad: filtroCapacidad
  }), [busqueda, filtroEstado, filtroPropietario, filtroCapacidad]);

  // Usar el hook con los filtros
  const { salones, propietariosUnicos, loading, error } = useSalonesAdmin(filtros);

  // Aplicar filtros locales adicionales (ya los aplica el backend, pero lo dejamos por si acaso)
  let filtrados = salones.filter((s) => {
    const matchBusqueda = s.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const matchEstado = filtroEstado === "Todos" || s.estado === filtroEstado;
    const matchPropietario = filtroPropietario === "Todos" || s.propietario === filtroPropietario;
    const matchCapacidad = filtroCapacidad === "Todos" ||
      (filtroCapacidad === "Pequeño (< 100)" && s.capacidad < 100) ||
      (filtroCapacidad === "Mediano (100-200)" && s.capacidad >= 100 && s.capacidad <= 200) ||
      (filtroCapacidad === "Grande (> 200)" && s.capacidad > 200);

    return matchBusqueda && matchEstado && matchPropietario && matchCapacidad;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Salones</h1>
          <div className="text-sm text-gray-500">
            Total: <span className="font-semibold text-gray-900">{filtrados.length}</span> salones
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar salón..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option>Todos</option>
            <option>Activo</option>
            <option>Inactivo</option>
            <option>Pendiente</option>
          </select>

          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
            value={filtroPropietario}
            onChange={(e) => setFiltroPropietario(e.target.value)}
          >
            {propietariosUnicos.map(p => <option key={p}>{p}</option>)}
          </select>

          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
            value={filtroCapacidad}
            onChange={(e) => setFiltroCapacidad(e.target.value)}
          >
            <option>Todos</option>
            <option>Pequeño (&lt; 100)</option>
            <option>Mediano (100-200)</option>
            <option>Grande (&gt; 200)</option>
          </select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 text-green-600 animate-spin" />
        </div>
      ) : (
        <>
          {/* Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtrados.map((s) => (
              <div key={s.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="bg-gradient-to-br from-green-400 to-green-600 p-3 rounded-full">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-gray-900">{s.nombre}</h2>
                        <p className="text-sm text-gray-500">{s.propietario}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${s.estado === "Activo" ? "bg-green-100 text-green-700" :
                      s.estado === "Pendiente" ? "bg-yellow-100 text-yellow-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                      {s.estado}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" /> Capacidad
                      </span>
                      <span className="font-semibold text-gray-900">{s.capacidad} personas</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" /> Ubicación
                      </span>
                      <span className="font-medium text-gray-900 text-right text-xs">{s.ubicacion}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-400" /> Precio base
                      </span>
                      <span className="font-semibold text-green-600">${s.precio.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" /> Reservas
                      </span>
                      <span className="font-medium text-gray-900">{s.reservas} este mes</span>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2 pt-4 border-t">
                    <button
                      onClick={() => setModal({ tipo: "ver", salon: s })}
                      className="flex-1 py-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                    >
                      <Eye className="w-4 h-4" /> Ver
                    </button>
                    <button
                      onClick={() => setModal({ tipo: "editar", salon: s })}
                      className="py-2 px-3 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setModal({ tipo: "desactivar", salon: s })}
                      className="py-2 px-3 rounded-lg bg-yellow-50 text-yellow-600 hover:bg-yellow-100 transition-colors"
                      title="Desactivar"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setModal({ tipo: "eliminar", salon: s })}
                      className="py-2 px-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filtrados.length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No se encontraron salones</p>
            </div>
          )}

          {/* Modal mejorado */}
          {modal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white p-6 rounded-xl shadow-xl max-w-lg w-full">
                <h3 className="text-xl font-semibold mb-4 text-gray-900">
                  {modal.tipo === "ver" && `Detalles de ${modal.salon.nombre}`}
                  {modal.tipo === "editar" && "Editar salón"}
                  {modal.tipo === "desactivar" && "Desactivar salón"}
                  {modal.tipo === "eliminar" && "Eliminar salón"}
                </h3>

                {modal.tipo === "ver" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Capacidad</p>
                        <p className="font-semibold text-gray-900">{modal.salon.capacidad} personas</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Precio base</p>
                        <p className="font-semibold text-green-600">${modal.salon.precio.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Ubicación</p>
                      <p className="font-semibold text-gray-900">{modal.salon.ubicacion}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Propietario</p>
                      <p className="font-semibold text-gray-900">{modal.salon.propietario}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Reservas este mes</p>
                      <p className="font-semibold text-gray-900">{modal.salon.reservas}</p>
                    </div>
                  </div>
                )}

                {modal.tipo === "editar" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nombre del salón
                      </label>
                      <input
                        type="text"
                        defaultValue={modal.salon.nombre}
                        className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Capacidad
                      </label>
                      <input
                        type="number"
                        defaultValue={modal.salon.capacidad}
                        className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Precio base
                      </label>
                      <input
                        type="number"
                        defaultValue={modal.salon.precio}
                        className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                  </div>
                )}

                {modal.tipo === "desactivar" && (
                  <p className="text-gray-600">
                    ¿Deseas desactivar <span className="font-semibold text-gray-900">{modal.salon.nombre}</span>?
                    El salón no aparecerá en búsquedas hasta que lo reactives.
                  </p>
                )}

                {modal.tipo === "eliminar" && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-red-800 font-medium mb-2">⚠️ Acción irreversible</p>
                    <p className="text-red-700 text-sm">
                      Se eliminará permanentemente <span className="font-semibold">{modal.salon.nombre}</span> y
                      todas sus {modal.salon.reservas} reservas asociadas.
                    </p>
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setModal(null)}
                    className="flex-1 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                  >
                    {modal.tipo === "ver" ? "Cerrar" : "Cancelar"}
                  </button>
                  {modal.tipo !== "ver" && (
                    <button
                      onClick={() => setModal(null)}
                      className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${modal.tipo === "eliminar" ? "bg-red-600 hover:bg-red-700" :
                        modal.tipo === "desactivar" ? "bg-yellow-500 hover:bg-yellow-600" :
                          "bg-green-600 hover:bg-green-700"
                        }`}
                    >
                      Confirmar
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SalonesAdmin;