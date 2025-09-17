import React, { useEffect, useState } from "react";
import FiltrosSalones from "../components/FiltrosSalones";
import OrdenarVista from "../components/OrdenarVista";
import SalonCard from "../components/SalonCard";
import MapaSalones from "../components/MapaSalones";
import { FaMapMarkedAlt } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

export default function SalonesPage() {
  const [salones, setSalones] = useState([]);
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

  // Simulamos cargar salones desde DB
  useEffect(() => {
    const data = [
      {
        id: 1,
        nombre: "Salón Elegance",
        ubicacion: "Palermo",
        capacidad: 120,
        precio: 180000,
        servicios: ["Catering", "Sonido", "Estacionamiento"],
        imagen: "https://picsum.photos/400/250?random=1",
        rating: 4.8,
        coordenadas: [-34.583, -58.41],
      },
      {
        id: 2,
        nombre: "Villa San Martín",
        ubicacion: "Belgrano",
        capacidad: 200,
        precio: 320000,
        servicios: ["Catering", "Decoración", "Pileta"],
        imagen: "https://picsum.photos/400/250?random=2",
        rating: 4.9,
        coordenadas: [-34.56, -58.45],
      },
      {
        id: 3,
        nombre: "Espacio Moderno",
        ubicacion: "Recoleta",
        capacidad: 60,
        precio: 150000,
        servicios: ["WiFi", "Sonido"],
        imagen: "https://picsum.photos/400/250?random=3",
        rating: 4.6,
        coordenadas: [-34.59, -58.39],
      },
    ];
    setSalones(data);
    setSalonesFiltrados(data);
  }, []);

  // 🔹 función para aplicar filtros
  const aplicarFiltros = () => {
    let filtrados = [...salones];

    // Localidad
    if (filtros.localidad !== "Todas las localidades") {
      filtrados = filtrados.filter((s) => s.ubicacion === filtros.localidad);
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
    setSalonesFiltrados(salones);
  };

  return (
    <div className="relative min-h-screen bg-white pt-16 pb-10 px-6 lg:px-20">
      {/* Botón flotante para abrir el mapa */}
      {!mapaActivo && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: 2 }}
          onClick={() => setMapaActivo(true)}
          className="fixed top-24 right-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-full shadow-lg"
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
                aplicarFiltros={aplicarFiltros}
                limpiarFiltros={limpiarFiltros}
              />
            </aside>

            <main className="flex-1">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Catálogo de Salones</h1>
              <p className="text-gray-600 mb-6">Encuentra el salón perfecto para tu evento</p>

              <OrdenarVista />

              <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {salonesFiltrados.map((salon) => (
                  <SalonCard key={salon.id} salon={salon} />
                ))}
              </div>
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
              <h1 className="text-2xl font-bold text-gray-800 mb-4">Salones Disponibles</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {salonesFiltrados.map((salon) => (
                  <SalonCard key={salon.id} salon={salon} small />
                ))}
              </div>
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
                <MapaSalones salones={salonesFiltrados} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
