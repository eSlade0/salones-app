import { useState, useEffect } from 'react';
import { FaCheckCircle, FaUtensils, FaCamera, FaPaintBrush, FaMusic, FaWifi, FaParking, FaSnowflake, FaLightbulb, FaVolumeUp, FaPlus } from "react-icons/fa";

const ICON_MAP = {
  'FaUtensils': FaUtensils,
  'FaCamera': FaCamera,
  'FaPaintBrush': FaPaintBrush,
  'FaMusic': FaMusic,
  'FaWifi': FaWifi,
  'FaParking': FaParking,
  'FaSnowflake': FaSnowflake,
  'FaLightbulb': FaLightbulb,
  'FaVolumeUp': FaVolumeUp,
  'FaCheckCircle': FaCheckCircle
};

const ServiciosSelector = ({
  serviciosDisponibles = [],
  serviciosSeleccionados = [],
  onChange
}) => {
  const [servicios, setServicios] = useState([]);
  const [nuevoServicio, setNuevoServicio] = useState("");
  const [nuevoPrecio, setNuevoPrecio] = useState("");

  useEffect(() => {
    // 1. Iniciamos con los servicios globales disponibles
    const mapaServicios = new Map();

    // Agregar servicios disponibles al mapa
    serviciosDisponibles.forEach(s => {
      mapaServicios.set(String(s.id), {
        ...s,
        seleccionado: false,
        es_incluido: true,
        precio_adicional: 0
      });
    });

    // 2. Procesar los seleccionados y fusionar
    serviciosSeleccionados.forEach(sel => {
      const idStr = String(sel.servicio_id);

      if (mapaServicios.has(idStr)) {
        // Si existe en disponibles, actualizar estado
        const existente = mapaServicios.get(idStr);
        mapaServicios.set(idStr, {
          ...existente,
          seleccionado: true,
          es_incluido: sel.es_incluido ?? true,
          precio_adicional: sel.precio_adicional || 0
        });
      } else if (sel.nombre) {
        // Si no existe pero tiene nombre (es personalizado), agregarlo
        // Usar un ID temporal si no tiene
        const tempId = sel.servicio_id || `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        mapaServicios.set(String(tempId), {
          id: tempId,
          nombre: sel.nombre,
          descripcion: "Servicio independiente",
          icono: "FaCheckCircle",
          tipo: "Personalizado",
          seleccionado: true,
          es_incluido: sel.es_incluido ?? false,
          precio_adicional: sel.precio_adicional || 0,
          isNew: !sel.servicio_id // Flag para saber si es nuevo sin guardar
        });
      }
    });

    setServicios(Array.from(mapaServicios.values()));
  }, [serviciosDisponibles, serviciosSeleccionados]); // Dependencias claves

  const notificarCambios = (nuevosServicios) => {
    const seleccionados = nuevosServicios
      .filter(s => s.seleccionado)
      .map(s => ({
        servicio_id: s.isNew ? null : (String(s.id).startsWith('custom-') ? null : s.id),
        nombre: s.nombre, // Importante para personalizados
        es_incluido: s.es_incluido,
        precio_adicional: s.es_incluido ? 0 : (s.precio_adicional || 0)
      }));
    onChange(seleccionados);
  };

  const handleToggleServicio = (servicioId) => {
    const nuevosServicios = servicios.map(s =>
      s.id === servicioId ? { ...s, seleccionado: !s.seleccionado } : s
    );
    // Actualizar estado local inmediatamente para feedback visual
    setServicios(nuevosServicios);
    // Notificar al padre
    notificarCambios(nuevosServicios);
  };

  const handleToggleTipo = (servicioId) => {
    const nuevosServicios = servicios.map(s =>
      s.id === servicioId ? {
        ...s,
        es_incluido: !s.es_incluido,
        precio_adicional: !s.es_incluido ? 0 : s.precio_adicional
      } : s
    );
    setServicios(nuevosServicios);
    notificarCambios(nuevosServicios);
  };

  const handlePrecioChange = (servicioId, precio) => {
    const nuevosServicios = servicios.map(s =>
      s.id === servicioId ? { ...s, precio_adicional: parseFloat(precio) || 0 } : s
    );
    setServicios(nuevosServicios);
    notificarCambios(nuevosServicios);
  };

  const handleAddCustomService = () => {
    if (!nuevoServicio.trim()) return;

    const nuevoItem = {
      id: `custom-${Date.now()}`,
      nombre: nuevoServicio,
      descripcion: "Servicio independiente",
      icono: "FaCheckCircle",
      tipo: "Personalizado",
      seleccionado: true,
      es_incluido: false,
      precio_adicional: parseFloat(nuevoPrecio) || 0,
      isNew: true
    };

    const nuevosServicios = [...servicios, nuevoItem];
    setServicios(nuevosServicios);
    notificarCambios(nuevosServicios);

    // Limpiar inputs
    setNuevoServicio("");
    setNuevoPrecio("");
  };

  const getIcon = (iconName) => {
    const IconComponent = ICON_MAP[iconName] || FaCheckCircle;
    return IconComponent;
  };

  const serviciosIncluidos = servicios.filter(s => s.seleccionado && s.es_incluido);
  const serviciosAdicionales = servicios.filter(s => s.seleccionado && !s.es_incluido);
  const serviciosDisponiblesNoSeleccionados = servicios.filter(s => !s.seleccionado && !s.isNew && !String(s.id).startsWith('custom-'));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Servicios del Salón</h3>
        <p className="text-sm text-gray-600 mb-4">
          Selecciona los servicios que ofreces y especifica si están incluidos o tienen costo adicional.
        </p>
      </div>

      {/* Servicios Incluidos */}
      {serviciosIncluidos.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
            <FaCheckCircle className="text-emerald-600" />
            Incluidos en el alquiler
          </h4>
          <div className="space-y-2">
            {serviciosIncluidos.map(servicio => {
              const IconComponent = getIcon(servicio.icono);
              return (
                <div key={servicio.id} className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                  <div className="flex items-center gap-3">
                    <IconComponent className="text-emerald-600" size={18} />
                    <span className="font-medium text-gray-900">{servicio.nombre}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleTipo(servicio.id)}
                      className="text-xs px-3 py-1 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                    >
                      Hacer adicional
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleServicio(servicio.id)}
                      className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Servicios Adicionales */}
      {serviciosAdicionales.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
            <FaPlus className="text-blue-600" />
            Servicios independientes / Adicionales
          </h4>
          <div className="space-y-2">
            {serviciosAdicionales.map(servicio => {
              const IconComponent = getIcon(servicio.icono);
              return (
                <div key={servicio.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-3 flex-1">
                    <IconComponent className="text-blue-600" size={18} />
                    <span className="font-medium text-gray-900">{servicio.nombre}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-gray-600">$</span>
                      <input
                        type="number"
                        value={servicio.precio_adicional || ''}
                        onChange={(e) => handlePrecioChange(servicio.id, e.target.value)}
                        className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                        placeholder="0"
                        min="0"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleTipo(servicio.id)}
                      className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Incluir
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleServicio(servicio.id)}
                      className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Servicios Disponibles */}
      {serviciosDisponiblesNoSeleccionados.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-700 mb-3">Agregar servicios preestablecidos</h4>
          <div className="grid grid-cols-2 gap-2">
            {serviciosDisponiblesNoSeleccionados.map(servicio => {
              const IconComponent = getIcon(servicio.icono);
              return (
                <button
                  key={servicio.id}
                  type="button"
                  onClick={() => handleToggleServicio(servicio.id)}
                  className="flex items-center gap-2 p-2 bg-white border border-gray-300 rounded-lg hover:border-emerald-500 hover:bg-emerald-50 transition-all text-left"
                >
                  <IconComponent className="text-gray-600" size={16} />
                  <span className="text-sm text-gray-900">{servicio.nombre}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Agregar Servicio Personalizado (Independiente) */}
      <div className="pt-6 border-t border-gray-200">
        <h4 className="font-medium text-gray-700 mb-3 block">¿Ofreces otros servicios independientes?</h4>
        <p className="text-sm text-gray-500 mb-3">
          Agrega servicios adicionales como bandas, cantantes, catering especial, etc.
        </p>
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="text-xs text-gray-600 mb-1 block">Nombre del servicio</label>
            <input
              type="text"
              value={nuevoServicio}
              onChange={(e) => setNuevoServicio(e.target.value)}
              placeholder="Ej: Banda en vivo, Catering Premium..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="w-32">
            <label className="text-xs text-gray-600 mb-1 block">Precio (opcional)</label>
            <input
              type="number"
              value={nuevoPrecio}
              onChange={(e) => setNuevoPrecio(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={handleAddCustomService}
            disabled={!nuevoServicio.trim()}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium"
          >
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiciosSelector;