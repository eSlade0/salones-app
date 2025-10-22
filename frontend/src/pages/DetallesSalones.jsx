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

export default function SalonDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { salon, loading, error } = useSalonDetalle(id);
  
  // Estado para servicios adicionales seleccionados
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState([]);

  // Estado de carga
  if (loading) {
    return (
      <div className="min-h-screen bg-white pt-16 pb-10 px-6 lg:px-20">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </div>
    );
  }

  // Estado de error
  if (error || !salon) {
    return (
      <div className="min-h-screen bg-white pt-16 pb-10 px-6 lg:px-20">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            {error || 'Salón no encontrado'}
          </h2>
          <p className="text-gray-600 mb-6">
            No pudimos cargar los detalles del salón solicitado.
          </p>
          <button
            onClick={() => navigate('/salones')}
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition"
          >
            Volver a Salones
          </button>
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
            // Ya es una URL completa
            return foto.url;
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
    <div className="min-h-screen bg-white pt-16 pb-10 px-6 lg:px-20">
      {/* Botón de regreso */}
      <div className="mb-4">
        <BackButton />
      </div>

      {/* Galería */}
      <Galeria imagenes={imagenes} />
      
      <div className="grid lg:grid-cols-3 gap-8 mt-6">
        {/* Columna izquierda (Info + Servicios + Reseñas) */}
        <div className="lg:col-span-2">
          <InfoGeneral salon={salon} />
          
          {salon.descripcion && (
            <section className="my-6">
              <h2 className="text-2xl font-semibold mb-3">Descripción</h2>
              <p className="text-gray-700">{salon.descripcion}</p>
            </section>
          )}
          
          <Servicios 
            salon={salon} 
            onServiciosChange={setServiciosSeleccionados}
          />
          
          <PoliticasNormas salon={salon} />
          
          {/* Componente de reseñas actualizado - ahora recibe salonId */}
          <Resenas salonId={id} />
        </div>

        {/* Columna derecha (Contacto + Disponibilidad) */}
        <div className="lg:col-span-1 space-y-6">
          <ContactoDirecto salon={salon} />
          <Disponibilidad 
            salonId={salon.id} 
            salon={salon}
            serviciosAdicionales={serviciosSeleccionados}
          />
        </div>
      </div>
    </div>
  );
}