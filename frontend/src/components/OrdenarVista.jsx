const OrdenarVista = () => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center mb-6">
      {/* Ordenar */}
      <div className="flex items-center gap-2 mb-3 md:mb-0">
        <label className="text-sm text-gray-600">Ordenar por:</label>
        <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
          <option>Relevancia</option>
          <option>Precio</option>
          <option>Valoración</option>
        </select>
      </div>

      {/* Vista */}
      <div className="flex items-center gap-2">
        <button className="p-2 border rounded-lg hover:bg-gray-100">
          📦
        </button>
        <button className="p-2 border rounded-lg hover:bg-gray-100">
          📋
        </button>
      </div>
    </div>
  );
};

export default OrdenarVista;
