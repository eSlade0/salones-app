import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

function FitBounds({ salones }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !salones || salones.length === 0) return;

    const coords = salones
      .map((s) => (Array.isArray(s.coordenadas) ? s.coordenadas : s.lat && s.lng ? [s.lat, s.lng] : null))
      .filter(Boolean);

    if (coords.length <= 1) return;

    const bounds = L.latLngBounds(coords);
    map.fitBounds(bounds, { padding: [60, 60] });
  }, [salones, map]);

  return null;
}

export default function MapaSalones({ salones = [], center = [-28.4696, -65.7852], zoom = 12 }) {
  return (
    <div className="w-full h-full rounded-lg overflow-hidden shadow-lg">
      <MapContainer center={center} zoom={zoom} style={{ height: "100%", width: "100%" }} scrollWheelZoom={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {salones.map((salon) => {
          const position = Array.isArray(salon.coordenadas)
            ? salon.coordenadas
            : salon.lat && salon.lng
            ? [salon.lat, salon.lng]
            : null;

          if (!position) return null;

          const priceLabel = typeof salon.precio === "number" ? `$${salon.precio.toLocaleString("es-AR")}` : salon.precio || "";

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
            <Marker key={salon.id ?? priceLabel + Math.random()} position={position} icon={priceIcon}>
              <Popup>
                <div style={{ minWidth: 140 }}>
                  <div style={{ fontWeight: 700 }}>{salon.nombre}</div>
                  {salon.ubicacion && <div style={{ fontSize: 12, color: "#6b7280" }}>{salon.ubicacion}</div>}
                  {salon.precio != null && (
                    <div style={{ marginTop: 6, color: "#16a34a", fontWeight: 700 }}>
                      {typeof salon.precio === "number" ? `$${salon.precio.toLocaleString("es-AR")}` : salon.precio}
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        <FitBounds salones={salones} />
      </MapContainer>
    </div>
  );
}
