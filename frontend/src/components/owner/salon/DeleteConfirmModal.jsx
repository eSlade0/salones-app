import React, { useState } from 'react';
import { AlertTriangle, Loader } from 'lucide-react';

const DeleteConfirmModal = ({ 
  salon, 
  isOpen, 
  onConfirm, 
  onCancel 
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm(salon.id);
    } catch (error) {
      console.error('Error al eliminar salón:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center space-x-3 p-6 pb-4">
          <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Confirmar eliminación
            </h3>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          <p className="text-gray-600 mb-4">
            ¿Estás seguro de que deseas eliminar el salón{' '}
            <span className="font-semibold">"{salon?.nombre}"</span>?
          </p>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  <strong>Esta acción no se puede deshacer.</strong> Se eliminarán:
                </p>
                <ul className="mt-2 text-sm text-yellow-700 list-disc list-inside space-y-1">
                  <li>Toda la información del salón</li>
                  <li>Todas las fotos asociadas</li>
                  <li>Todas las etiquetas asignadas</li>
                  <li>Historial y estadísticas (cuando estén implementadas)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-3 px-6 py-4 bg-gray-50 rounded-b-lg">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
          >
            {isDeleting && <Loader className="w-4 h-4 animate-spin" />}
            <span>{isDeleting ? 'Eliminando...' : 'Eliminar salón'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;