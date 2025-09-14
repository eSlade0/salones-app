export default function PreciosPaquetes() {
  return (
    <section className="mb-6">
      <h2 className="text-2xl font-semibold mb-4">Precios y Paquetes</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { titulo: "Básico", precio: "$180.000", desc: ["Salón por 6 horas", "Sonido e iluminación", "Mesas y sillas", "Estacionamiento"] },
          { titulo: "Completo", precio: "$320.000", desc: ["Todo lo del básico", "Decoración incluida", "Coordinador de eventos", "Servicio de mozos", "Limpieza post-evento"], popular: true },
          { titulo: "Premium", precio: "$450.000", desc: ["Todo lo del completo", "Catering gourmet", "Barra libre premium", "DJ profesional", "Fotografía del evento"] },
        ].map((p, i) => (
          <div key={i} className={`p-4 border rounded-lg shadow-sm ${p.popular ? "border-emerald-600" : "border-gray-200"}`}>
            {p.popular && <span className="bg-emerald-600 text-white px-2 py-1 text-xs rounded-full">Más Popular</span>}
            <h3 className="text-xl font-bold mt-2">{p.titulo}</h3>
            <p className="text-2xl font-bold text-emerald-600">{p.precio}</p>
            <ul className="mt-2 text-gray-700 space-y-1">
              {p.desc.map((d, j) => <li key={j}>• {d}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="text-sm text-gray-500 mt-2">Los precios pueden variar según la fecha y temporada. Consultá por descuentos para eventos entre semana.</p>
    </section>
  );
}
