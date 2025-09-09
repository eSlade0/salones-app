import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Icono personalizado para evitar errores de ruta de iconos en Leaflet
const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function ClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

export default function MapaSalones() {
  const [salones, setSalones] = useState([
    { id: 1, nombre: "Salón Centro", lat: -34.6037, lng: -58.3816 },
    { id: 2, nombre: "Salón Norte", lat: -34.52, lng: -58.7 },
  ]);

  const [nuevoSalon, setNuevoSalon] = useState(null);

  const handleMapClick = (latlng) => {
    setNuevoSalon(latlng);
    console.log("Coordenadas nuevas:", latlng.lat, latlng.lng);
    // Aquí podrías abrir un modal y hacer POST al backend
  };

  return (
    <div className="mt-16 w-full h-64 rounded-2xl overflow-hidden shadow-lg border border-gray-200">
  <MapContainer
    center={[-34.6037, -58.3816]}
    zoom={13}
    className="w-full h-full "
  >
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />

    {/* Ejemplo de marcador */}
    <Marker position={[-34.6037, -58.3816]}>
      <Popup>Salón de ejemplo</Popup>
    </Marker>
  </MapContainer>
</div>

  );
}
