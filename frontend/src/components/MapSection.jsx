import { useEffect, useState, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { salonesApi } from "../api/salonesApi";
import { useNavigate } from "react-router-dom";

// Helper para obtener URL completa de imagen (igual que en SalonCard)
const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) {
    return url;
  } else {
    return `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}${url}`;
  }
};

export default function MapSection() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [salones, setSalones] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Coordenadas de Catamarca, Argentina
    const centerLat = -28.4696;
    const centerLng = -65.7852;
    const zoom = 13;

    // Inicializar mapa solo si no existe
    if (!mapInstanceRef.current && mapRef.current) {
      const map = L.map(mapRef.current, {
        center: [centerLat, centerLng],
        zoom: zoom,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
      }).addTo(map);

      mapInstanceRef.current = map;

      // Cargar salones cuando el mapa se mueva
      const loadSalonesInBounds = async () => {
        try {
          const bounds = map.getBounds();
          const data = await salonesApi.getSalonesByBounds({
            minLat: bounds.getSouth(),
            maxLat: bounds.getNorth(),
            minLng: bounds.getWest(),
            maxLng: bounds.getEast(),
          });
          
          setSalones(data);
        } catch (error) {
          console.error("Error al cargar salones:", error);
        } finally {
          setLoading(false);
        }
      };

      // Cargar inicialmente
      loadSalonesInBounds();

      // Recargar cuando el usuario mueva el mapa
      map.on('moveend', loadSalonesInBounds);
    }

    return () => {
      // Limpiar mapa al desmontar
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

      // Actualizar marcadores cuando cambien los salones
  useEffect(() => {
    if (!mapInstanceRef.current || salones.length === 0) return;

    const map = mapInstanceRef.current;

    // Limpiar marcadores existentes
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Icono personalizado para marcadores
    const createCustomIcon = (precio) => {
      const priceLabel = precio ? `$${parseFloat(precio).toLocaleString("es-AR")}` : "Ver";
      
      const html = `
        <div class="custom-home-marker" style="display: flex; flex-direction: column; align-items: center; transform: translateY(-8px);">
          <div class="marker-pill" style="
            background-color: #111827;
            color: white;
            border-radius: 20px;
            padding: 6px 14px;
            font-size: 13px;
            font-weight: 700;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            border: 2px solid white;
            white-space: nowrap;
            cursor: pointer;
            transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
          ">
            ${priceLabel}
          </div>
          <div class="marker-arrow" style="
            width: 0;
            height: 0;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-top: 8px solid white;
            margin-top: -1.5px;
            filter: drop-shadow(0 2px 2px rgba(0,0,0,0.1));
            transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
          "></div>
        </div>
      `;

      return L.divIcon({
        className: "leaflet-price-icon-home border-0 bg-transparent",
        html,
        iconSize: [80, 48],
        iconAnchor: [40, 48],
      });
    };

    // Agregar marcadores
    salones.forEach((salon) => {
      if (salon.lat && salon.lng) {
        const marker = L.marker([parseFloat(salon.lat), parseFloat(salon.lng)], { 
          icon: createCustomIcon(salon.precio_base) 
        }).addTo(map);

        const fotoObj = salon.fotos?.find(f => f.es_principal) || salon.fotos?.[0];
        const fotoPrincipal = fotoObj ? getImageUrl(fotoObj.url) : null;
        
        // Escapar comillas en el nombre para evitar errores en HTML
        const nombreEscapado = salon.nombre.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        
        marker.bindPopup(
          `<div style="font-family: sans-serif; min-width: 200px;">
             ${fotoPrincipal ? `<img src="${fotoPrincipal}" alt="${nombreEscapado}" style="width: 100%; height: 120px; object-fit: cover; border-radius: 8px; margin-bottom: 8px;" onerror="this.style.display='none'" />` : ''}
             <strong style="font-size: 16px;">${salon.nombre}</strong><br/>
             <span style="color: #666; font-size: 13px;">${salon.localidad}, ${salon.provincia}</span><br/>
             <span style="color: #059669; font-weight: bold; font-size: 15px;">${parseFloat(salon.precio_base).toLocaleString('es-AR')}</span><br/>
             <span style="color: #666; font-size: 13px;">Capacidad: ${salon.capacidad} personas</span><br/>
             ${parseFloat(salon.calificacion_promedio || 0) > 0 ? `<span style="color: #f59e0b;">★ ${parseFloat(salon.calificacion_promedio).toFixed(1)}</span>` : '<span style="color: #666;">Nuevo</span>'}<br/>
             <button 
               onclick="window.location.href='/salones/${salon.id}'" 
               style="margin-top: 8px; width: 100%; padding: 8px; background: #059669; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600;"
             >
               Ver Detalles
             </button>
           </div>`,
          {
            maxWidth: 250
          }
        );
      }
    });
  }, [salones]);

  return (
    <section className="pt-0 pb-12 bg-white">
      <style>{`
        .leaflet-marker-icon:hover {
          z-index: 1000 !important;
        }
        .leaflet-marker-icon:hover .marker-pill {
          transform: scale(1.15);
          background-color: #10b981 !important;
          border-color: #ffffff !important;
          box-shadow: 0 8px 16px rgba(16, 185, 129, 0.4) !important;
        }
        .leaflet-marker-icon:hover .marker-arrow {
          transform: translateY(2px);
          border-top-color: #10b981 !important;
        }
      `}</style>
      <div className="max-w-6xl mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-4 text-gray-800">
          Salones en Catamarca
        </h2>
        <p className="text-gray-600 mb-6">
          Descubrí los espacios disponibles en tu ciudad
        </p>
        {loading && (
          <div className="text-emerald-600 mb-4">Cargando salones...</div>
        )}
        {!loading && salones.length === 0 && (
          <div className="text-gray-600 mb-4">
            No hay salones en esta área. Prueba moviendo el mapa.
          </div>
        )}
        {!loading && salones.length > 0 && (
          <div className="text-gray-600 mb-4">
            {salones.length} {salones.length === 1 ? 'salón' : 'salones'} en el área visible
          </div>
        )}
        <div
          ref={mapRef}
          className="w-full h-96 rounded-xl shadow-lg border relative z-10"
        ></div>
      </div>
    </section>
  );
}