import React, { useState, useCallback, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { salonesApi } from "../api/salonesApi";

// Importar los estilos de Leaflet
import 'leaflet/dist/leaflet.css';

// Configurar los iconos por defecto de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Componente para manejar eventos del mapa y cargar salones dinámicamente
function MapEventsHandler({ onBoundsChange }) {
  const map = useMap();

  useMapEvents({
    moveend: () => {
      const bounds = map.getBounds();
      onBoundsChange(bounds);
    },
    zoomend: () => {
      const bounds = map.getBounds();
      onBoundsChange(bounds);
    },
  });

  // Cargar salones al montar el componente
  useEffect(() => {
    const bounds = map.getBounds();
    onBoundsChange(bounds);
  }, [map, onBoundsChange]);

  return null;
}

export default function MapaSalones({ 
  center = [-28.4696, -65.7852], 
  zoom = 12,
  onVerDetalles = null,
  useDynamicLoading = true, // Prop para activar/desactivar carga dinámica
  onSalonesChange = null, // Callback para notificar cambios en salones
  onLoadingChange = null  // Callback para notificar cambios en loading
}) {
  const [visibleSalones, setVisibleSalones] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Notificar cambios al componente padre
  useEffect(() => {
    if (onSalonesChange) {
      onSalonesChange(visibleSalones);
    }
  }, [visibleSalones, onSalonesChange]);

  useEffect(() => {
    if (onLoadingChange) {
      onLoadingChange(isLoading);
    }
  }, [isLoading, onLoadingChange]);

  // Función para cargar salones según los bounds del mapa
  const loadSalonesInBounds = useCallback(async (bounds) => {
    if (!useDynamicLoading) return;

    try {
      setIsLoading(true);
      setError(null);
      
      // Extraer coordenadas del bounds
      const northEast = bounds.getNorthEast();
      const southWest = bounds.getSouthWest();
      
      const boundsParams = {
        minLat: southWest.lat,
        maxLat: northEast.lat,
        minLng: southWest.lng,
        maxLng: northEast.lng,
      };

      console.log('Cargando salones en área:', boundsParams);

      // Llamar a la API para obtener salones en el área
      const salones = await salonesApi.getSalonesByBounds(boundsParams);
      
      console.log(`Salones cargados: ${salones.length}`);
      setVisibleSalones(salones);
    } catch (error) {
      console.error('Error al cargar salones:', error);
      setError('Error al cargar los salones del área');
    } finally {
      setIsLoading(false);
    }
  }, [useDynamicLoading]);

  // Componente PopupContent para manejar el contenido del popup
  const PopupContent = ({ salon }) => {
    const handleVerDetalles = (e) => {
      e.preventDefault();
      if (onVerDetalles) {
        onVerDetalles(salon);
      } else {
        console.log('Ver detalles del salón:', salon);
      }
    };

    return (
      <div style={{ minWidth: 160, maxWidth: 250 }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
          {salon.nombre}
        </div>
        
        {(salon.localidad || salon.ubicacion) && (
          <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 2 }}>
            📍 {salon.localidad || salon.ubicacion}
          </div>
        )}
        
        {salon.capacidad && (
          <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 2 }}>
            👥 Capacidad: {salon.capacidad} personas
          </div>
        )}
        
        {(salon.precio_base || salon.precio) && (
          <div style={{ 
            marginTop: 6, 
            marginBottom: 8, 
            color: "#16a34a", 
            fontWeight: 700,
            fontSize: 14
          }}>
            💰 ${(salon.precio_base || salon.precio).toLocaleString("es-AR")}
          </div>
        )}
        
        <button
          onClick={handleVerDetalles}
          style={{
            width: '100%',
            backgroundColor: '#16a34a',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#15803d'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#16a34a'}
        >
          👁️ Ver detalles
        </button>
      </div>
    );
  };
  
  return (
    <div className="w-full h-full rounded-lg overflow-hidden shadow-lg relative">
      {/* Indicador de carga */}
      {isLoading && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-white px-4 py-2 rounded-full shadow-lg">
          <span className="text-sm font-medium">Cargando salones...</span>
        </div>
      )}

      {/* Mensaje de error */}
      {error && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg">
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      <MapContainer 
        center={center} 
        zoom={zoom} 
        style={{ height: "100%", width: "100%" }} 
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Componente para manejar eventos y cargar salones dinámicamente */}
        {useDynamicLoading && (
          <MapEventsHandler onBoundsChange={loadSalonesInBounds} />
        )}
        
        {/* Renderizar marcadores */}
        {visibleSalones.map((salon, index) => {
          // Determinar la posición del marcador
          let position = null;
          
          if (salon.lat && salon.lng) {
            const lat = parseFloat(salon.lat);
            const lng = parseFloat(salon.lng);
            if (!isNaN(lat) && !isNaN(lng)) {
              position = [lat, lng];
            }
          }
          
          if (!position) {
            console.log(`Salón ${salon.nombre} no tiene coordenadas válidas`);
            return null;
          }
          
          const precio = salon.precio_base || salon.precio;
          const priceLabel = precio 
            ? `$${precio.toLocaleString("es-AR")}` 
            : "Sin precio";
            
          const html = `
            <div style="display:inline-block; transform: translateY(-6px);">
              <div style="
                background: #ffffff;
                border-radius: 18px;
                padding: 6px 10px;
                font-size: 13px;
                font-weight: 700;
                color: #16a34a;
                box-shadow: 0 4px 10px rgba(0,0,0,0.15);
                border: 1px solid rgba(0,0,0,0.08);
                white-space: nowrap;
                cursor: pointer;
                transition: all 0.2s;
              ">
                ${priceLabel}
              </div>
              <div style="
                width:0;
                height:0;
                border-left:8px solid transparent;
                border-right:8px solid transparent;
                border-top:10px solid #ffffff;
                margin: -1px auto 0;
                filter: drop-shadow(0 2px 4px rgba(0,0,0,0.08));
              "></div>
            </div>
          `;
          
          const priceIcon = L.divIcon({
            className: "leaflet-price-icon",
            html,
            iconSize: [80, 40],
            iconAnchor: [40, 40],
          });
          
          return (
            <Marker 
              key={salon.id || `salon-${index}`}
              position={position} 
              icon={priceIcon}
            >
              <Popup>
                <PopupContent salon={salon} />
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Contador de salones */}
      {useDynamicLoading && visibleSalones.length > 0 && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-white px-3 py-2 rounded-lg shadow-lg">
          <span className="text-sm font-medium text-gray-700">
            {visibleSalones.length} {visibleSalones.length === 1 ? 'salón' : 'salones'}
          </span>
        </div>
      )}
    </div>
  );
}