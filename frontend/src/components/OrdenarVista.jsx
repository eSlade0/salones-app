import { FaTh, FaList } from "react-icons/fa";

const OrdenarVista = ({ ordenar, setOrdenar, vistaGrid, setVistaGrid, totalSalones }) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
      {/* Contador de resultados */}
      <div className="text-sm text-gray-600">
        Mostrando <span className="font-semibold text-gray-800">{totalSalones}</span> {totalSalones === 1 ? 'salón' : 'salones'}
      </div>

      <div className="flex items-center gap-4">
        {/* Ordenar */}
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 font-medium">Ordenar por:</label>
          <select 
            value={ordenar}
            onChange={(e) => setOrdenar(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          >
            <option value="recientes">Más recientes</option>
            <option value="precio_asc">Precio: Menor a Mayor</option>
            <option value="precio_desc">Precio: Mayor a Menor</option>
            <option value="valoracion">Mejor valorados</option>
            <option value="capacidad">Mayor capacidad</option>
          </select>
        </div>

        {/* Vista Grid/List */}
        <div className="flex items-center gap-2 border border-gray-300 rounded-lg p-1">
          <button 
            onClick={() => setVistaGrid(true)}
            className={`p-2 rounded transition ${
              vistaGrid 
                ? "bg-emerald-600 text-white" 
                : "text-gray-600 hover:bg-gray-100"
            }`}
            title="Vista en cuadrícula"
          >
            <FaTh size={16} />
          </button>
          <button 
            onClick={() => setVistaGrid(false)}
            className={`p-2 rounded transition ${
              !vistaGrid 
                ? "bg-emerald-600 text-white" 
                : "text-gray-600 hover:bg-gray-100"
            }`}
            title="Vista en lista"
          >
            <FaList size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrdenarVista;
