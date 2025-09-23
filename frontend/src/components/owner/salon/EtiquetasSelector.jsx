import React from 'react';
import { Loader } from 'lucide-react';

const EtiquetasSelector = ({ 
  etiquetas = [], 
  selectedEtiquetas = [], 
  onEtiquetaToggle, 
  loading = false 
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">
        Etiquetas del salón
      </label>
      
      {loading ? (
        <div className="flex items-center justify-center py-4">
          <Loader className="w-5 h-5 animate-spin text-gray-400" />
          <span className="ml-2 text-gray-500">Cargando etiquetas...</span>
        </div>
      ) : etiquetas.length === 0 ? (
        <div className="text-center py-4">
          <p className="text-gray-500">No hay etiquetas disponibles</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {etiquetas.map((etiqueta) => (
            <label 
              key={etiqueta.etiqueta_id} 
              className="flex items-center space-x-2 p-2 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedEtiquetas.includes(etiqueta.etiqueta_id)}
                onChange={() => onEtiquetaToggle(etiqueta.etiqueta_id)}
                className="text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">{etiqueta.nombre}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export default EtiquetasSelector;