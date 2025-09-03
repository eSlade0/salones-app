import { useState, useEffect } from "react";
import FiltrosSalones from "../components/FiltrosSalones";
import OrdenarVista from "../components/OrdenarVista";
import SalonCard from "../components/SalonCard";
import MapaSalones from "../components/MapaSalones";

const SalonesPage = () => {
  const [salones, setSalones] = useState([]);

  const mockSalones = [
    {
      id: 1,
      nombre: "Salón Elegance",
      ubicacion: "Palermo",
      capacidad: "Hasta 120 personas",
      precio: 180000,
      disponible: true,
      imagen: "https://picsum.photos/400/250?random=1",
      rating: 4.8,
      coordenadas: [-34.583, -58.41],
    },
    {
      id: 2,
      nombre: "Villa San Martín",
      ubicacion: "Belgrano",
      capacidad: "Hasta 200 personas",
      precio: 320000,
      disponible: true,
      imagen: "https://picsum.photos/400/250?random=2",
      rating: 4.9,
      coordenadas: [-34.56, -58.45],
    },
    {
      id: 3,
      nombre: "Espacio Moderno",
      ubicacion: "Recoleta",
      capacidad: "Hasta 60 personas",
      precio: 150000,
      disponible: true,
      imagen: "https://picsum.photos/400/250?random=3",
      rating: 4.6,
      coordenadas: [-34.59, -58.39],
    },
    {
      id: 4,
      nombre: "Quinta Los Robles",
      ubicacion: "San Telmo",
      capacidad: "Hasta 150 personas",
      precio: 280000,
      disponible: false,
      imagen: "https://picsum.photos/400/250?random=4",
      rating: 4.7,
      coordenadas: [-34.62, -58.38],
    },
  ];

  useEffect(() => {
    setSalones(mockSalones);
  }, []);

  return (
    <div className="min-h-screen bg-white pt-24 pb-10 px-6 lg:px-20 flex flex-col lg:flex-row gap-8">
      {/* Filtros + Mapa */}
      <aside className="w-full lg:w-72 flex flex-col">
        <FiltrosSalones />
        <MapaSalones salones={salones} />
      </aside>

      {/* Catálogo */}
      <main className="flex-1">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Catálogo de Salones
        </h1>
        <p className="text-gray-600 mb-6">
          Encuentra el salón perfecto para tu evento
        </p>

        <OrdenarVista />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {salones.map((salon) => (
            <SalonCard key={salon.id} salon={salon} />
          ))}
        </div>
      </main>
    </div>
  );
};

export default SalonesPage;
