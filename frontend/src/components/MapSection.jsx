// src/components/MapSection.jsx
import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function MapSection() {
  useEffect(() => {
    // Inicializar mapa
    const map = L.map("map", {
      center: [-28.4696, -65.7852], // Coordenadas de Catamarca
      zoom: 13,
    });

    // Agregar capa base (tiles)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
    }).addTo(map);

    // Datos de salones (puedes expandir la lista)
    const salones = [
      {
        nombre: "Salón Crystal",
        precio: "$38,500",
        capacidad: "200 personas",
        coords: [-28.4685, -65.7792],
      },
      {
        nombre: "Espacio Moderno",
        precio: "$55,000",
        capacidad: "350 personas",
        coords: [-28.472, -65.7875],
      },
      {
        nombre: "Quinta Los Olivos",
        precio: "$85,000",
        capacidad: "500 personas",
        coords: [-28.465, -65.782],
      },
      {
        nombre: "Salón Imperial",
        precio: "$62,000",
        capacidad: "300 personas",
        coords: [-28.471, -65.7902],
      },
    ];

    // Icono personalizado para marcadores
    const salonIcon = L.icon({
      iconUrl:
        "https://cdn-icons-png.flaticon.com/512/854/854878.png", // icono ubicación
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });

    // Agregar marcadores
    salones.forEach((salon) => {
      L.marker(salon.coords, { icon: salonIcon })
        .addTo(map)
        .bindPopup(
          `<div style="font-family: sans-serif;">
             <strong>${salon.nombre}</strong><br/>
             Precio: ${salon.precio}<br/>
             Capacidad: ${salon.capacidad}
           </div>`
        );
    });

    return () => {
      map.remove(); // limpiar al desmontar
    };
  }, []);

  return (
    <section className="pt-0 pb-12 bg-white">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-4 text-gray-800">
          Salones en Catamarca
        </h2>
        <p className="text-gray-600 mb-6">
          Descubrí los espacios disponibles en tu ciudad
        </p>
        <div
          id="map"
            className="w-full h-96 rounded-xl shadow-lg border relative z-10"
        ></div>
      </div>
    </section>
  );
}
