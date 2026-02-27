import { MapPin, Users, Star, Calendar } from "lucide-react";

export default function InfoGeneral({ salon }) {
  const formatPrice = (precio) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(precio);
  };

  return (
    <section className="mb-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{salon.nombre}</h1>

        <div className="flex items-center text-gray-600 mb-2">
          <MapPin className="w-5 h-5 mr-2" />
          <span>
            {salon.direccion && `${salon.direccion}, `}
            {salon.localidad}, {salon.departamento}, {salon.provincia}
          </span>
        </div>

        {salon.calificacion_promedio > 0 && (
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold">{salon.calificacion_promedio.toFixed(1)}</span>
            <span className="text-gray-600">({salon.total_resenas} reseñas)</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg mb-6">
        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-emerald-600" />
          <div>
            <p className="text-sm text-gray-600">Capacidad</p>
            <p className="font-semibold text-gray-900">{salon.capacidad} personas</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-emerald-600" />
          <div>
            <p className="text-sm text-gray-600">Precio desde</p>
            {salon.descuento_activo && salon.descuento_porcentaje > 0 ? (
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-400 line-through">{formatPrice(salon.precio_base)}</p>
                <p className="font-semibold text-orange-600">
                  {formatPrice(Math.round(salon.precio_base - (salon.precio_base * salon.descuento_porcentaje / 100)))}
                </p>
                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  -{salon.descuento_porcentaje}%
                </span>
              </div>
            ) : (
              <p className="font-semibold text-gray-900">{formatPrice(salon.precio_base)}</p>
            )}
          </div>
        </div>
      </div>

      {salon.etiquetas && salon.etiquetas.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Ideal para:</h3>
          <div className="flex flex-wrap gap-2">
            {salon.etiquetas.map((etiqueta) => (
              <span
                key={etiqueta.etiqueta_id}
                className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm"
              >
                {etiqueta.nombre}
              </span>
            ))}
          </div>
        </div>
      )}

    </section>
  );
}