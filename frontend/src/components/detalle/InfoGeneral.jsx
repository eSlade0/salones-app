import { MapPin, Users, Star, Calendar, AlertCircle, FileText } from "lucide-react";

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
            <p className="font-semibold text-gray-900">{formatPrice(salon.precio_base)}</p>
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

      {(salon.politica_cancelacion || salon.normas_salon) && (
        <div className="mt-6 space-y-4">
          {salon.politica_cancelacion && (
            <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Política de Cancelación</h3>
                  <p className="text-sm text-blue-800 whitespace-pre-line">
                    {salon.politica_cancelacion}
                  </p>
                </div>
              </div>
            </div>
          )}

          {salon.normas_salon && (
            <div className="border-l-4 border-amber-500 bg-amber-50 p-4 rounded">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-amber-900 mb-2">Normas del Salón</h3>
                  <p className="text-sm text-amber-800 whitespace-pre-line">
                    {salon.normas_salon}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}