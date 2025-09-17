const FiltrosSalones = ({ filtros, setFiltros, aplicarFiltros, limpiarFiltros }) => {
  const toggleServicio = (serv) => {
    setFiltros((prev) => ({
      ...prev,
      servicios: prev.servicios.includes(serv)
        ? prev.servicios.filter((s) => s !== serv)
        : [...prev.servicios, serv],
    }));
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md w-full lg:w-72">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Filtros</h2>

      {/* Fecha */}
      <label className="block text-sm font-medium text-gray-700 mb-1">Fecha del Evento</label>
      <input
        type="date"
        value={filtros.fecha}
        onChange={(e) => setFiltros({ ...filtros, fecha: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4"
      />

      {/* Localidad */}
      <label className="block text-sm font-medium text-gray-700 mb-1">Localidad</label>
      <select
        value={filtros.localidad}
        onChange={(e) => setFiltros({ ...filtros, localidad: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4"
      >
        <option>Todas las localidades</option>
        <option>Palermo</option>
        <option>Belgrano</option>
        <option>Recoleta</option>
      </select>

      {/* Capacidad */}
      <label className="block text-sm font-medium text-gray-700 mb-2">Capacidad</label>
      <div className="space-y-1 mb-4">
        {["Hasta 50 personas", "50 - 100 personas", "100 - 200 personas", "Más de 200 personas"].map(
          (cap, i) => (
            <label key={i} className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="radio"
                name="capacidad"
                checked={filtros.capacidad === cap}
                onChange={() => setFiltros({ ...filtros, capacidad: cap })}
                className="text-emerald-600"
              />
              {cap}
            </label>
          )
        )}
      </div>

      {/* Rango de Precio */}
      <label className="block text-sm font-medium text-gray-700 mb-2">Rango de Precio</label>
      <input
        type="range"
        min="50000"
        max="500000"
        step="10000"
        value={filtros.precioMax}
        onChange={(e) => setFiltros({ ...filtros, precioMax: Number(e.target.value) })}
        className="w-full mb-2 accent-emerald-600"
      />
      <div className="flex justify-between text-xs text-gray-500 mb-4">
        <span>$50.000</span>
        <span>${filtros.precioMax.toLocaleString()}</span>
      </div>

      {/* Servicios */}
      <label className="block text-sm font-medium text-gray-700 mb-2">Servicios Incluidos</label>
      <div className="space-y-1 mb-4">
        {["Catering", "Sonido", "Decoración", "Pileta", "Estacionamiento", "WiFi"].map((serv, i) => (
          <label key={i} className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={filtros.servicios.includes(serv)}
              onChange={() => toggleServicio(serv)}
              className="text-emerald-600"
            />
            {serv}
          </label>
        ))}
      </div>

      {/* Botones */}
      <div className="flex gap-2">
        <button
          onClick={aplicarFiltros}
          className="flex-1 bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition"
        >
          Aplicar Filtros
        </button>
        <button
          onClick={limpiarFiltros}
          className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-100 transition"
        >
          Limpiar
        </button>
      </div>
    </div>
  );
};

export default FiltrosSalones;
