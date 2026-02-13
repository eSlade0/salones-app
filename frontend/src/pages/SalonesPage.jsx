import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import FiltrosSalones from "../components/FiltrosSalones";
import OrdenarVista from "../components/OrdenarVista";
import SalonCard from "../components/SalonCard";
import MapaSalones from "../components/MapaSalones";
import { FaMapMarkedAlt, FaSpinner } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useSalones } from "../hooks/useSalones";

export default function SalonesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mapaActivo, setMapaActivo] = useState(false);
  const [vistaGrid, setVistaGrid] = useState(true); // 🔹 NUEVO: Vista grid/list
  const [ordenar, setOrdenar] = useState('recientes'); // 🔹 NUEVO: Ordenamiento

  // 🔹 Filtros actuales
  const [filtros, setFiltros] = useState({
    fecha: "",
    departamento: "",
    localidad: "Todas las localidades",
    capacidad: "",
    precioMax: 500000,
    servicios: [],
    ordenar: 'recientes'
  });

  // 🔹 Hook personalizado para manejar salones (autoLoad = false para manejar filtros por URL)
  const { salones, loading, error, cargarSalones } = useSalones({}, false);

  // 🔹 Salones del mapa (se actualizan dinámicamente por zona)
  const [salonesDelMapa, setSalonesDelMapa] = useState([]);

  // 🔹 Función para manejar navegación a detalles desde el mapa
  const handleVerDetalles = (salon) => {
    navigate(`/salones/${salon.id}`);
  };

  // 🔹 Función para actualizar salones cuando se mueve el mapa
  const handleSalonesMapaChange = (nuevosSalones) => {
    console.log('📍 Salones actualizados en el mapa:', nuevosSalones.length);
    setSalonesDelMapa(nuevosSalones);
  };

  // 🔹 Aplicar filtros cuando el usuario hace clic en "Aplicar Filtros"
  const aplicarFiltros = async () => {
    const filtrosConOrdenamiento = {
      ...filtros,
      ordenar: ordenar
    };
    await cargarSalones(filtrosConOrdenamiento);
  };

  // 🔹 Limpiar filtros
  const limpiarFiltros = async () => {
    const filtrosLimpios = {
      fecha: "",
      departamento: "",
      localidad: "Todas las localidades",
      capacidad: "",
      precioMax: 500000,
      servicios: [],
      ordenar: 'recientes'
    };
    setFiltros(filtrosLimpios);
    setOrdenar('recientes');
    await cargarSalones(filtrosLimpios);

    // Limpiar URL params
    navigate('/salones', { replace: true });
  };

  // 🔹 Efecto para aplicar ordenamiento cuando cambia
  useEffect(() => {
    if (ordenar !== filtros.ordenar) {
      const filtrosActualizados = { ...filtros, ordenar };
      // Solo actualizar si no estamos cargando inicialmente por URL
      if (!loading) {
        setFiltros(filtrosActualizados);
        cargarSalones(filtrosActualizados);
      }
    }
  }, [ordenar]);

  // 🔹 Efecto inicial para leer URL params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const fecha = params.get('fecha');
    const departamento = params.get('departamento');
    const localidad = params.get('localidad') || params.get('ubicacion');
    const invitados = params.get('invitados');
    // Para filtros futuros si se usa share URL
    const precioMax = params.get('precioMax');

    // Si hay params, usarlos
    if (fecha || departamento || localidad || invitados || precioMax) {
      let capacidadFiltro = "";

      // Mapear invitados a rango de capacidad
      if (invitados) {
        const inv = parseInt(invitados);
        if (inv <= 50) capacidadFiltro = "Hasta 50 personas";
        else if (inv <= 100) capacidadFiltro = "50 - 100 personas";
        else if (inv <= 200) capacidadFiltro = "100 - 200 personas";
        else capacidadFiltro = "Más de 200 personas";
      }

      const nuevosFiltros = {
        ...filtros,
        fecha: fecha || "",
        departamento: departamento || "",
        localidad: localidad || "Todas las localidades",
        capacidad: capacidadFiltro,
      };

      setFiltros(nuevosFiltros);
      cargarSalones(nuevosFiltros);
    } else {
      // Carga inicial sin params
      cargarSalones();
    }
  }, [location.search]);

  // 🔹 Manejo de estados de carga
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-5xl text-emerald-600 mb-4 mx-auto" />
          <p className="text-gray-600 font-medium">Cargando salones...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error al cargar salones</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => cargarSalones()}
            className="bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition font-medium"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gray-50 pt-16 pb-10 px-6 lg:px-20">
      {/* Botón flotante para abrir el mapa */}
      {!mapaActivo && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: 2 }}
          onClick={() => setMapaActivo(true)}
          className="fixed top-24 right-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-full shadow-lg hover:bg-emerald-700 transition font-medium"
        >
          <FaMapMarkedAlt size={18} />
          <span>Ver en mapa</span>
        </motion.button>
      )}

      <AnimatePresence mode="wait">
        {!mapaActivo ? (
          <motion.div
            key="vista-normal"
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col lg:flex-row gap-8"
          >
            {/* Sidebar de Filtros */}
            <aside className="w-full lg:w-72">
              <FiltrosSalones
                filtros={filtros}
                setFiltros={setFiltros}
                aplicarFiltros={aplicarFiltros}
                limpiarFiltros={limpiarFiltros}
                totalResultados={salones.length}
              />
            </aside>

            {/* Contenido Principal */}
            <main className="flex-1">
              {/* Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">Catálogo de Salones</h1>
                  <p className="text-gray-600">
                    Encuentra el espacio perfecto para tu evento
                  </p>
                </div>
              </div>

              {/* Ordenar y Vista */}
              <OrdenarVista
                ordenar={ordenar}
                setOrdenar={setOrdenar}
                vistaGrid={vistaGrid}
                setVistaGrid={setVistaGrid}
                totalSalones={salones.length}
              />

              {/* Grid de Salones o Estado Vacío */}
              {salones.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl shadow-sm">
                  <div className="text-gray-400 text-7xl mb-4">🏢</div>
                  <h3 className="text-2xl font-semibold text-gray-700 mb-2">
                    No se encontraron salones
                  </h3>
                  <p className="text-gray-500 mb-6">
                    Prueba ajustando los filtros de búsqueda
                  </p>
                  <button
                    onClick={limpiarFiltros}
                    className="bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition font-medium"
                  >
                    Limpiar filtros
                  </button>
                </div>
              ) : (
                <div className={
                  vistaGrid
                    ? "grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                    : "flex flex-col gap-4"
                }>
                  {salones.map((salon) => (
                    <SalonCard
                      key={salon.id}
                      salon={salon}
                      small={!vistaGrid}
                    />
                  ))}
                </div>
              )}
            </main>
          </motion.div>
        ) : (
          <motion.div
            key="vista-mapa"
            layout
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="flex flex-col lg:flex-row gap-6"
          >
            {/* Lista de salones */}
            <div className="flex-1 overflow-y-auto max-h-[calc(100vh-120px)] pr-4">
              <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold text-gray-800">
                  {salonesDelMapa.length} Salones en esta Zona
                </h1>

              </div>

              {salonesDelMapa.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                  <div className="text-gray-400 text-6xl mb-4">🗺️</div>
                  <p className="text-gray-600 font-medium mb-2">No hay salones en esta zona</p>
                  <p className="text-gray-500 text-sm">Mueve el mapa para explorar otras áreas</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {salonesDelMapa.map((salon) => (
                    <SalonCard key={salon.id} salon={salon} small />
                  ))}
                </div>
              )}
            </div>

            {/* Mapa */}
            <div className="w-full lg:w-[40%] relative ml-auto">
              <button
                onClick={() => setMapaActivo(false)}
                className="absolute top-3 right-3 z-50 bg-emerald-600 text-white p-3 rounded-full shadow-lg hover:bg-emerald-700 transition"
                aria-label="Cerrar mapa"
              >
                <FaMapMarkedAlt size={18} />
              </button>

              <div className="sticky top-20 h-[70vh] rounded-xl overflow-hidden shadow-lg">
                <MapaSalones
                  center={[-28.4696, -65.7852]}
                  zoom={13}
                  onVerDetalles={handleVerDetalles}
                  useDynamicLoading={true}
                  onSalonesChange={handleSalonesMapaChange}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}