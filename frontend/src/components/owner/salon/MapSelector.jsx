import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, RotateCcw } from 'lucide-react';

// Configurar iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Coordenadas de San Fernando del Valle de Catamarca
const CATAMARCA_CENTER = [-28.4696, -65.7795];
const DEFAULT_ZOOM = 13;

const MapSelector = ({ 
  lat, 
  lng, 
  onLocationChange,
  disabled = false 
}) => {
  // Inicializar posición con valores válidos
  const getInitialPosition = () => {
    if (lat && lng && typeof lat === 'number' && typeof lng === 'number') {
      return [lat, lng];
    }
    return CATAMARCA_CENTER;
  };

  const [position, setPosition] = useState(getInitialPosition);

  // Actualizar posición cuando cambien las props
  useEffect(() => {
    const newPosition = getInitialPosition();
    if (newPosition[0] !== position[0] || newPosition[1] !== position[1]) {
      setPosition(newPosition);
    }
  }, [lat, lng]);

  // Componente para manejar clics en el mapa
  const MapClickHandler = () => {
    useMapEvents({
      click: (e) => {
        if (!disabled) {
          const newPosition = [e.latlng.lat, e.latlng.lng];
          setPosition(newPosition);
          onLocationChange(e.latlng.lat, e.latlng.lng);
        }
      },
    });
    return null;
  };

  // Componente para centrar el mapa cuando cambia la posición
  const MapUpdater = ({ center }) => {
    const map = useMap();
    
    useEffect(() => {
      if (center && center[0] !== CATAMARCA_CENTER[0] && center[1] !== CATAMARCA_CENTER[1]) {
        map.setView(center, map.getZoom());
      }
    }, [center, map]);
    
    return null;
  };

  // Resetear a la posición por defecto
  const handleReset = () => {
    setPosition(CATAMARCA_CENTER);
    onLocationChange(null, null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Ubicación en el mapa
        </label>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Resetear</span>
        </button>
      </div>

      <div className="relative z-0">
        <div className="h-64 w-full rounded-lg overflow-hidden border border-gray-300 relative z-0">
          <MapContainer
            center={position}
            zoom={DEFAULT_ZOOM}
            style={{ height: '100%', width: '100%' }}
            className={disabled ? 'pointer-events-none opacity-60 z-0' : 'z-0'}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {position && (
              <Marker position={position} />
            )}
            
            <MapClickHandler />
            <MapUpdater center={position} />
          </MapContainer>
        </div>

        {/* Información de la ubicación */}
        <div className="mt-2 text-sm text-gray-600">
          {position && 
           position[0] !== null && 
           position[1] !== null && 
           typeof position[0] === 'number' && 
           typeof position[1] === 'number' && 
           (position[0] !== CATAMARCA_CENTER[0] || position[1] !== CATAMARCA_CENTER[1]) ? (
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>
                Ubicación seleccionada: {position[0].toFixed(6)}, {position[1].toFixed(6)}
              </span>
            </div>
          ) : (
            <p className="text-gray-500">
              {disabled 
                ? 'Mapa deshabilitado en modo edición'
                : 'Haz clic en el mapa para seleccionar la ubicación del salón'
              }
            </p>
          )}
        </div>
      </div>

      {/* Instrucciones */}
      {!disabled && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex">
            <MapPin className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="ml-3">
              <p className="text-sm text-blue-800">
                <strong>Instrucciones:</strong>
              </p>
              <ul className="mt-1 text-sm text-blue-700 space-y-1">
                <li>• Haz clic en el mapa para marcar la ubicación exacta de tu salón</li>
                <li>• El marcador rojo indica la posición seleccionada</li>
                <li>• Puedes hacer zoom y mover el mapa para mayor precisión</li>
                <li>• Esta ubicación se usará para mostrar tu salón a los clientes</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapSelector;