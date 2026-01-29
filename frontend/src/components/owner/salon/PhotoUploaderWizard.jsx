import React, { useState } from 'react';
import { Upload, Loader, Image as ImageIcon, X } from 'lucide-react';

const PhotoUploaderWizard = ({ salonId }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [error, setError] = useState(null);

  const handleFileChange = async (files) => {
    if (!files || files.length === 0) return;
    
    setIsUploading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append('fotos', file);
      });

      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/salones/${salonId}/fotos`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log('Fotos subidas exitosamente:', result);
        // Agregar fotos subidas a la lista
        if (result.fotos) {
          setUploadedPhotos(prev => [...prev, ...result.fotos]);
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al subir fotos');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('image/')
    );
    
    if (files.length > 0) {
      handleFileChange(files);
    }
  };

  const handleDeletePhoto = async (fotoId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/salones/${salonId}/fotos/${fotoId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setUploadedPhotos(prev => prev.filter(foto => foto.id !== fotoId));
      }
    } catch (error) {
      console.error('Error al eliminar foto:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Sube fotos de tu salón</h3>
        <p className="text-sm text-gray-600">
          Agrega fotos de tu salón de eventos. La primera foto será la principal.
        </p>
      </div>

      {/* Zona de arrastrar y soltar */}
      <div 
        className={`border-2 border-dashed rounded-lg p-8 transition-colors ${
          dragOver 
            ? 'border-emerald-500 bg-emerald-50' 
            : 'border-gray-300 hover:border-emerald-400 bg-gray-50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileChange(e.target.files)}
          className="hidden"
          id={`file-upload-wizard-${salonId}`}
          disabled={isUploading}
        />
        
        <label
          htmlFor={`file-upload-wizard-${salonId}`}
          className="cursor-pointer flex flex-col items-center"
        >
          {isUploading ? (
            <>
              <Loader className="w-12 h-12 animate-spin text-emerald-600 mb-3" />
              <p className="text-sm text-gray-600 font-medium">Subiendo fotos...</p>
            </>
          ) : (
            <>
              <Upload className="w-12 h-12 text-gray-400 mb-3" />
              <div className="text-center">
                <p className="text-sm text-gray-700 font-medium mb-1">
                  {dragOver 
                    ? 'Suelta las imágenes aquí' 
                    : 'Arrastra imágenes o haz clic para seleccionar'
                  }
                </p>
                <p className="text-xs text-gray-500">
                  PNG, JPG, WebP hasta 10MB cada una
                </p>
              </div>
            </>
          )}
        </label>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Galería de fotos subidas */}
      {uploadedPhotos.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            Fotos subidas ({uploadedPhotos.length})
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {uploadedPhotos.map((foto, index) => (
              <div key={foto.id} className="relative group">
                <img
                  src={foto.url}
                  alt={`Foto ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                />
                {index === 0 && (
                  <div className="absolute top-2 left-2 bg-emerald-600 text-white text-xs px-2 py-1 rounded shadow">
                    Principal
                  </div>
                )}
                <button
                  onClick={() => handleDeletePhoto(foto.id)}
                  className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-700"
                  title="Eliminar foto"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Información adicional */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <ImageIcon className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-blue-800 space-y-1">
            <p>💡 <strong>Consejos:</strong></p>
            <ul className="list-disc list-inside space-y-0.5 ml-2">
              <li>La primera foto subida será la imagen principal de tu salón</li>
              <li>Puedes subir múltiples fotos a la vez</li>
              <li>Arrastra y suelta para una experiencia más rápida</li>
              <li>Las fotos de buena calidad atraen más clientes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoUploaderWizard;
