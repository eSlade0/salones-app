import { FaFilter, FaTimes } from "react-icons/fa";
import { useEffect, useState } from "react";
import { salonesApi } from "../api/salonesApi";
import { useServicios } from "../hooks/useServicios";

const FiltrosSalones = ({ filtros, setFiltros, aplicarFiltros, limpiarFiltros, totalResultados, isMobileModal = false }) => {
  const [ubicacionesActivas, setUbicacionesActivas] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [localidades, setLocalidades] = useState([]);
  const { servicios, loading: loadingServicios } = useServicios();

  useEffect(() => {
    const fetchUbicaciones = async () => {
      try {
        const data = await salonesApi.getUbicacionesActivas();
        setUbicacionesActivas(data);
        setDepartamentos(data.map(u => u.departamento));
      } catch (error) {
        console.error("Error cargando ubicaciones activas:", error);
      }
    };
    fetchUbicaciones();
  }, []);

  useEffect(() => {
    if (filtros.departamento) {
      const depto = ubicacionesActivas.find(u => u.departamento === filtros.departamento);
      if (depto) {
        setLocalidades(depto.localidades);
      } else {
        setLocalidades([]);
      }
    } else {
      setLocalidades([]);
    }
  }, [filtros.departamento, ubicacionesActivas]);

  const toggleServicio = (serv) => {
    setFiltros((prev) => ({
      ...prev,
      servicios: prev.servicios.includes(serv)
        ? prev.servicios.filter((s) => s !== serv)
        : [...prev.servicios, serv],
    }));
  };

  // Verificar si hay filtros activos
  const hayFiltrosActivos = () => {
    return (
      filtros.fecha !== "" ||
      (filtros.departamento && filtros.departamento !== "") ||
      filtros.localidad !== "Todas las localidades" ||
      filtros.capacidad !== "" ||
      filtros.precioMax !== 500000 ||
      filtros.servicios.length > 0
    );
  };

  return (
    <div className={isMobileModal ? "w-full" : "bg-white p-6 rounded-xl shadow-md w-full lg:w-72 sticky top-20"}>
      {/* Header */}
      {!isMobileModal && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FaFilter className="text-emerald-600" />
            <h2 className="text-lg font-semibold text-gray-800">Filtros</h2>
          </div>
          {hayFiltrosActivos() && (
            <button
              onClick={limpiarFiltros}
              className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1"
              title="Limpiar todos los filtros"
            >
              <FaTimes size={10} />
              Limpiar
            </button>
          )}
        </div>
      )}

      {/* Botón limpiar extra para modal, al principio */}
      {isMobileModal && hayFiltrosActivos() && (
        <div className="flex justify-end mb-4">
          <button
            onClick={limpiarFiltros}
            className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1 bg-red-50 px-3 py-1.5 rounded-lg w-full justify-center"
          >
            <FaTimes size={12} />
            Limpiar todos los filtros
          </button>
        </div>
      )}

      {/* Total de resultados */}
      {totalResultados !== undefined && (
        <div className="mb-4 p-3 bg-emerald-50 rounded-lg">
          <p className="text-sm text-emerald-700 font-medium">
            {totalResultados} {totalResultados === 1 ? 'salón encontrado' : 'salones encontrados'}
          </p>
        </div>
      )}

      {/* Fecha */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Fecha del Evento
        </label>
        <input
          type="date"
          value={filtros.fecha}
          onChange={(e) => setFiltros({ ...filtros, fecha: e.target.value })}
          min={new Date().toISOString().split('T')[0]}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
        {filtros.fecha && (
          <p className="mt-1 text-xs text-gray-500">
            Mostrando solo salones disponibles
          </p>
        )}
      </div>

      {/* Departamento */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Departamento
        </label>
        <select
          value={filtros.departamento || ''}
          onChange={(e) => {
            const nuevoDepto = e.target.value;
            setFiltros({
              ...filtros,
              departamento: nuevoDepto,
              localidad: "Todas las localidades"
            });
            // Reset local localities handled by effect or parent logic if needed
          }}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        >
          <option value="">Todos los departamentos</option>
          {departamentos.map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Localidad */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Localidad
        </label>
        <select
          value={filtros.localidad}
          onChange={(e) => setFiltros({ ...filtros, localidad: e.target.value })}
          disabled={!filtros.departamento}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-400"
        >
          <option>Todas las localidades</option>
          {localidades.map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      {/* Capacidad */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Capacidad
        </label>
        <div className="space-y-2">
          {[
            "Hasta 50 personas",
            "50 - 100 personas",
            "100 - 200 personas",
            "Más de 200 personas"
          ].map((cap) => (
            <label key={cap} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-gray-800">
              <input
                type="radio"
                name="capacidad"
                checked={filtros.capacidad === cap}
                onChange={() => setFiltros({ ...filtros, capacidad: cap })}
                className="text-emerald-600 focus:ring-emerald-500"
              />
              {cap}
            </label>
          ))}
        </div>
      </div>

      {/* Rango de Precio */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Precio Máximo
        </label>
        <input
          type="range"
          min="50000"
          max="500000"
          step="10000"
          value={filtros.precioMax}
          onChange={(e) => setFiltros({ ...filtros, precioMax: Number(e.target.value) })}
          className="w-full mb-2 bg-gray-200 accent-emerald-600 h-2 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between items-center text-xs text-gray-600">
          <span>$50.000</span>
          <span className="font-semibold text-emerald-600">
            ${filtros.precioMax.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Servicios */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Servicios Incluidos
        </label>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
          {loadingServicios ? (
            <p className="text-sm text-gray-500 italic">Cargando servicios...</p>
          ) : servicios.length === 0 ? (
            <p className="text-sm text-gray-500">No hay servicios disponibles.</p>
          ) : (
            servicios.map((serv) => (
              <label key={serv.id} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-gray-800">
                <input
                  type="checkbox"
                  checked={filtros.servicios.includes(serv.nombre)}
                  onChange={() => toggleServicio(serv.nombre)}
                  className="text-emerald-600 focus:ring-emerald-500 rounded"
                />
                <span className="truncate">{serv.nombre}</span>
              </label>
            ))
          )}
        </div>
        {filtros.servicios.length > 0 && (
          <p className="mt-2 text-xs text-gray-500">
            {filtros.servicios.length} {filtros.servicios.length === 1 ? 'servicio seleccionado' : 'servicios seleccionados'}
          </p>
        )}
      </div>

      {/* Botones */}
      <div className="flex gap-2">
        <button
          onClick={aplicarFiltros}
          className="flex-1 bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 transition font-medium text-sm shadow-sm"
        >
          Aplicar Filtros
        </button>
        {hayFiltrosActivos() && (
          <button
            onClick={limpiarFiltros}
            className="px-4 border border-gray-300 py-2.5 rounded-lg hover:bg-gray-50 transition text-sm"
            title="Limpiar filtros"
          >
            <FaTimes />
          </button>
        )}
      </div>
    </div>
  );
};

export default FiltrosSalones;
