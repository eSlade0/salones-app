import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

// Importar los estilos de Leaflet
import 'leaflet/dist/leaflet.css';

// Configurar los iconos por defecto de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function FitBounds({ salones }) {
  const map = useMap();
  
  useEffect(() => {
    if (!map || !salones || salones.length === 0) return;
    
    const coords = salones
      .map((s) => {
        const position = Array.isArray(s.coordenadas) 
          ? s.coordenadas 
          : s.lat && s.lng 
          ? [parseFloat(s.lat), parseFloat(s.lng)] 
          : null;
        
        console.log(`Coordenadas para ${s.nombre}:`, position);
        return position;
      })
      .filter(Boolean);
    
    console.log('Coordenadas válidas para bounds:', coords);
    
    if (coords.length <= 1) {
      console.log('No hay suficientes coordenadas para hacer fitBounds');
      return;
    }
    
    try {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [60, 60] });
      console.log('FitBounds aplicado correctamente');
    } catch (error) {
      console.error('Error en fitBounds:', error);
    }
  }, [salones, map]);
  
  return null;
}

export default function MapaSalones({ 
  salones = [], 
  center = [-28.4696, -65.7852], 
  zoom = 12,
  onVerDetalles = null // Función callback para manejar "ver detalles"
}) {
  // Debug: ver qué coordenadas llegan
  console.log('=== DEBUG MAPA ===');
  console.log('Salones recibidos:', salones);
  console.log('Total de salones:', salones.length);
  
  // Verificar cada salón individualmente
  const salonesConCoordenadas = salones.filter(salon => {
    const hasCoordinates = (Array.isArray(salon.coordenadas) && salon.coordenadas.length === 2) ||
                          (salon.lat && salon.lng);
    
    console.log(`Salón ${salon.nombre}:`, {
      coordenadas: salon.coordenadas,
      lat: salon.lat,
      lng: salon.lng,
      hasValidCoordinates: hasCoordinates
    });
    
    return hasCoordinates;
  });
  
  console.log(`Salones con coordenadas válidas: ${salonesConCoordenadas.length}/${salones.length}`);
  console.log('==================');

  // Componente PopupContent para manejar el contenido del popup
  const PopupContent = ({ salon }) => {
    const handleVerDetalles = (e) => {
      e.preventDefault();
      if (onVerDetalles) {
        onVerDetalles(salon);
      } else {
        // Fallback: navegar usando window.location o React Router
        console.log('Ver detalles del salón:', salon);
        // window.location.href = `/salones/${salon.id}`;
      }
    };

    return (
      <div style={{ minWidth: 160, maxWidth: 250 }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
          {salon.nombre}
        </div>
        
        {salon.ubicacion && (
          <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 2 }}>
            📍 {salon.ubicacion}
          </div>
        )}
        
        {salon.capacidad && (
          <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 2 }}>
            👥 Capacidad: {salon.capacidad} personas
          </div>
        )}
        
        {salon.precio != null && (
          <div style={{ 
            marginTop: 6, 
            marginBottom: 8, 
            color: "#16a34a", 
            fontWeight: 700,
            fontSize: 14
          }}>
            💰 {typeof salon.precio === "number" 
              ? `$${salon.precio.toLocaleString("es-AR")}` 
              : salon.precio}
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
    <div className="w-full h-full rounded-lg overflow-hidden shadow-lg">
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
        
        {salones.map((salon, index) => {
          // Determinar la posición del marcador
          let position = null;
          
          if (Array.isArray(salon.coordenadas) && salon.coordenadas.length === 2) {
            // Verificar que sean números válidos
            const [lat, lng] = salon.coordenadas;
            if (!isNaN(lat) && !isNaN(lng) && lat !== null && lng !== null) {
              position = [parseFloat(lat), parseFloat(lng)];
            }
          } else if (salon.lat && salon.lng) {
            // Usar lat/lng directos
            const lat = parseFloat(salon.lat);
            const lng = parseFloat(salon.lng);
            if (!isNaN(lat) && !isNaN(lng)) {
              position = [lat, lng];
            }
          }
          
          if (!position) {
            console.log(`Salón ${salon.nombre} no tiene coordenadas válidas, saltando marcador`);
            return null;
          }
          
          console.log(`Creando marcador para ${salon.nombre} en posición:`, position);
          
          const priceLabel = typeof salon.precio === "number" 
            ? `$${salon.precio.toLocaleString("es-AR")}` 
            : salon.precio || "Sin precio";
            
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
        
        <FitBounds salones={salonesConCoordenadas} />
      </MapContainer>
    </div>
  );
}