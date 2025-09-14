import { useParams } from "react-router-dom";
import Galeria from "../components/detalle/Galeria";
import InfoGeneral from "../components/detalle/InfoGeneral";
import Servicios from "../components/detalle/Servicios";
import PreciosPaquetes from "../components/detalle/PreciosPaquete";
import Resenas from "../components/detalle/Resenas";
import ContactoDirecto from "../components/detalle/ContactoDirecto";
import Disponibilidad from "../components/detalle/Disponibilidad";

export default function SalonDetalle() {
  const { id } = useParams();

  const salon = {
    id: 1,
    nombre: "Salón Elegance",
    direccion: "Av. Santa Fe 3421, Palermo, Buenos Aires",
    capacidad: 120,
    superficie: 250,
    estacionamiento: 30,
    horario: "24 hs",
    rating: 4.8,
    reseñas: 127,
    descripcion: `Salón Elegance es el lugar perfecto para celebrar tus eventos más importantes.
    Con capacidad para 120 personas, techos altos, iluminación LED regulable, pista de baile y jardín con pérgola.`,
    imagenes: [
      "https://picsum.photos/800/400?random=1",
      "https://picsum.photos/800/400?random=2",
      "https://picsum.photos/800/400?random=3",
    ],
  };

  return (
    <div className="min-h-screen bg-white pt-16 pb-10 px-6 lg:px-20">
      {/* Galería */}
      <Galeria imagenes={salon.imagenes} />

      <div className="grid lg:grid-cols-3 gap-8 mt-6">
        {/* Columna izquierda (Info + Servicios + Paquetes + Reseñas) */}
        <div className="lg:col-span-2">
          <InfoGeneral salon={salon} />

          <section className="my-6">
            <h2 className="text-2xl font-semibold mb-3">Descripción</h2>
            <p className="text-gray-700">{salon.descripcion}</p>
          </section>

          <Servicios />
          <PreciosPaquetes />
          <Resenas rating={salon.rating} total={salon.reseñas} />
        </div>

        {/* Columna derecha (Contacto + Disponibilidad) */}
        <div className="lg:col-span-1 space-y-6">
          <ContactoDirecto salon={salon} />
          <Disponibilidad />
        </div>
      </div>
    </div>
  );
}
