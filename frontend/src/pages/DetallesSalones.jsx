// src/pages/DetallesSalones.jsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSalonDetalle } from "../hooks/useSalonDetalle";
import Galeria from "../components/detalle/Galeria";
import InfoGeneral from "../components/detalle/InfoGeneral";
import Servicios from "../components/detalle/Servicios";
import PoliticasNormas from "../components/detalle/PoliticasNormas";
import Resenas from "../components/detalle/Resenas";
import ContactoDirecto from "../components/detalle/ContactoDirecto";
import Disponibilidad from "../components/detalle/Disponibilidad";
import BackButton from "../components/BackButton";
import { FaSpinner } from "react-icons/fa";

export default function SalonDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { salon, loading, error } = useSalonDetalle(id);
  
  // Estado para servicios adicionales seleccionados
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState([]);

  // Estado de carga
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16 pb-10 px-6 lg:px-20">
        <div className="flex flex-col justify-center items-center h-96">
          <FaSpinner className="animate-spin text-5xl text-emerald-600 mb-4" />
          <p className="text-gray-600 font-medium">Cargando detalles del salón...</p>
        </div>
      </div>
    );
  }

  // Estado de error
  if (error || !salon) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16 pb-10 px-6 lg:px-20">
        <div className="max-w-2xl mx-auto text-center py-12">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-red-600 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">
              Error al cargar los detalles del salón
            </h2>
            <p className="text-gray-600 mb-6">
              {error || 'No pudimos cargar los detalles del salón solicitado.'}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="bg-gray-200 text-gray-700 px-6 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium"
              >
                Reintentar
              </button>
              <button
                onClick={() => navigate('/salones')}
                className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg hover:bg-emerald-700 transition font-medium"
              >
                Volver a Salones
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Procesar las imágenes del salón
  const imagenes = salon.fotos && salon.fotos.length > 0 
    ? salon.fotos
        .sort((a, b) => {
          // Ordenar: principal primero, luego por orden
          if (a.es_principal && !b.es_principal) return -1;
          if (!a.es_principal && b.es_principal) return 1;
          return (a.orden || 0) - (b.orden || 0);
        })
        .map(foto => {
          // Verificar si la URL ya es completa o solo es el nombre del archivo
          if (foto.url.startsWith('http')) {
            return foto.url;
          } else if (foto.url.startsWith('/uploads')) {
            // Si ya tiene /uploads, solo agregar la base URL
            return `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}${foto.url}`;
          } else {
            // Es solo el nombre del archivo, construir URL completa
            return `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/uploads/salones/${foto.url}`;
          }
        })
    : [
        "https://picsum.photos/800/400?random=1",
        "https://picsum.photos/800/400?random=2", 
        "https://picsum.photos/800/400?random=3"
      ];

  return (
    <div className="min-h-screen bg-gray-50 pt-16 pb-10 px-6 lg:px-20">
      {/* Botón de regreso */}
      <div className="mb-4">
        <BackButton />
      </div>

      {/* Galería */}
      <Galeria imagenes={imagenes} />
      
      <div className="grid lg:grid-cols-3 gap-8 mt-6">
        {/* Columna izquierda (Info + Servicios + Reseñas) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <InfoGeneral salon={salon} />
          </div>
          
          {salon.descripcion && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-semibold mb-3 text-gray-800">Descripción</h2>
              <p className="text-gray-700 leading-relaxed">{salon.descripcion}</p>
            </div>
          )}
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <Servicios 
              salon={salon} 
              onServiciosChange={setServiciosSeleccionados}
            />
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <PoliticasNormas salon={salon} />
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <Resenas salonId={id} />
          </div>
        </div>

        {/* Columna derecha (Contacto + Disponibilidad) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-md p-6 sticky top-20">
            <ContactoDirecto salon={salon} />
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <Disponibilidad 
              salonId={salon.id} 
              salon={salon}
              serviciosAdicionales={serviciosSeleccionados}
            />
          </div>
        </div>
      </div>
    </div>
  );
}