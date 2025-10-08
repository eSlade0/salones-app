import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FiltrosSalones from "../components/FiltrosSalones";
import OrdenarVista from "../components/OrdenarVista";
import SalonCard from "../components/SalonCard";
import MapaSalones from "../components/MapaSalones";
import { FaMapMarkedAlt, FaSpinner } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useSalones } from "../hooks/useSalones";

export default function SalonesPage() {
  const navigate = useNavigate();
  const [salonesFiltrados, setSalonesFiltrados] = useState([]);
  const [mapaActivo, setMapaActivo] = useState(false);

  // 🔹 filtros actuales
  const [filtros, setFiltros] = useState({
    fecha: "",
    localidad: "Todas las localidades",
    capacidad: "",
    precioMax: 500000,
    servicios: [],
  });

  // 🔹 Hook personalizado para manejar salones
  const { salones, loading, error, cargarSalones } = useSalones();

  // 🔹 Función para manejar navegación a detalles desde el mapa
  const handleVerDetalles = (salon) => {
    navigate(`/salones/${salon.id}`);
  };

  // 🔹 Aplicar filtros cuando cambien los salones o filtros
  useEffect(() => {
    aplicarFiltros();
  }, [salones, filtros]);

  // 🔹 función para aplicar filtros
  const aplicarFiltros = () => {
    let filtrados = [...salones];

    // Localidad
    if (filtros.localidad !== "Todas las localidades") {
      filtrados = filtrados.filter((s) => 
        s.localidad === filtros.localidad || s.ubicacion.includes(filtros.localidad)
      );
    }

    // Capacidad
    if (filtros.capacidad) {
      if (filtros.capacidad === "Hasta 50 personas")
        filtrados = filtrados.filter((s) => s.capacidad <= 50);
      if (filtros.capacidad === "50 - 100 personas")
        filtrados = filtrados.filter((s) => s.capacidad > 50 && s.capacidad <= 100);
      if (filtros.capacidad === "100 - 200 personas")
        filtrados = filtrados.filter((s) => s.capacidad > 100 && s.capacidad <= 200);
      if (filtros.capacidad === "Más de 200 personas")
        filtrados = filtrados.filter((s) => s.capacidad > 200);
    }

    // Precio
    filtrados = filtrados.filter((s) => s.precio <= filtros.precioMax);

    // Servicios
    if (filtros.servicios.length > 0) {
      filtrados = filtrados.filter((s) =>
        filtros.servicios.every((srv) => s.servicios.includes(srv))
      );
    }

    setSalonesFiltrados(filtrados);
  };

  // 🔹 limpiar filtros
  const limpiarFiltros = () => {
    setFiltros({
      fecha: "",
      localidad: "Todas las localidades",
      capacidad: "",
      precioMax: 500000,
      servicios: [],
    });
    // Recargar salones desde la API
    cargarSalones({});
  };

  // 🔹 aplicar filtros con API
  const aplicarFiltrosAPI = async () => {
    await cargarSalones(filtros);
  };

  // 🔹 Manejo de estados de carga
  if (loading) {
    return (
      <div className="min-h-screen bg-white pt-16 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-emerald-600 mb-4 mx-auto" />
          <p className="text-gray-600">Cargando salones...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">Error al cargar salones</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => cargarSalones()}
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-white pt-16 pb-10 px-6 lg:px-20">
      {/* Botón flotante para abrir el mapa */}
      {!mapaActivo && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: 2 }}
          onClick={() => setMapaActivo(true)}
          className="fixed top-24 right-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-full shadow-lg hover:bg-emerald-700 transition"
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
            <aside className="w-full lg:w-72">
              <FiltrosSalones
                filtros={filtros}
                setFiltros={setFiltros}
                aplicarFiltros={aplicarFiltrosAPI}
                limpiarFiltros={limpiarFiltros}
              />
            </aside>

            <main className="flex-1">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">Catálogo de Salones</h1>
                  <p className="text-gray-600">
                    {salonesFiltrados.length} {salonesFiltrados.length === 1 ? 'salón encontrado' : 'salones encontrados'}
                  </p>
                </div>
                <button
                  onClick={() => cargarSalones()}
                  className="text-emerald-600 hover:text-emerald-700 transition flex items-center gap-2"
                  title="Actualizar salones"
                >
                  <FaSpinner className="text-sm" />
                  Actualizar
                </button>
              </div>

              <OrdenarVista />

              {salonesFiltrados.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">🏢</div>
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">
                    No se encontraron salones
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Prueba ajustando los filtros de búsqueda
                  </p>
                  <button
                    onClick={limpiarFiltros}
                    className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition"
                  >
                    Limpiar filtros
                  </button>
                </div>
              ) : (
                <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  {salonesFiltrados.map((salon) => (
                    <SalonCard key={salon.id} salon={salon} />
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
            <div className="flex-1 overflow-y-auto max-h-[calc(100vh-60px)] pr-6">
              <h1 className="text-2xl font-bold text-gray-800 mb-4">
                {salonesFiltrados.length} Salones Disponibles
              </h1>
              
              {salonesFiltrados.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No hay salones que mostrar en el mapa</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {salonesFiltrados.map((salon) => (
                    <SalonCard key={salon.id} salon={salon} small />
                  ))}
                </div>
              )}
            </div>

            {/* Mapa */}
            <div className="w-full lg:w-[40%] relative ml-auto">
              <button
                onClick={() => setMapaActivo(false)}
                className="absolute top-3 right-3 z-50 bg-emerald-600 text-white p-2 rounded-full shadow-lg hover:bg-emerald-700 transition"
                aria-label="Cerrar mapa"
              >
                <FaMapMarkedAlt size={18} />
              </button>

              <div className="sticky top-16 h-[65vh] rounded-lg overflow-hidden shadow-lg">
                <MapaSalones 
                  center={[-28.4696, -65.7852]}
                  zoom={13}
                  onVerDetalles={handleVerDetalles}
                  useDynamicLoading={true}
                  onSalonesChange={(salonesDelMapa) => setSalonesFiltrados(salonesDelMapa)}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}