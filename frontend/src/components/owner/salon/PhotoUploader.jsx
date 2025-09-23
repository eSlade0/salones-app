import React, { useState } from 'react';
import { Upload, Loader } from 'lucide-react';

const PhotoUploader = ({ salonId, onPhotoUpload }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileChange = async (files) => {
    if (!files || files.length === 0) return;
    
    setIsUploading(true);
    try {
      await onPhotoUpload(files, salonId);
    } catch (error) {
      console.error('Error al subir archivos:', error);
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

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700">
        Fotos del salón
      </label>
      
      <div 
        className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
          dragOver 
            ? 'border-emerald-500 bg-emerald-50' 
            : 'border-gray-300 hover:border-emerald-500'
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
          id={`file-upload-${salonId}`}
          disabled={isUploading}
        />
        
        <label
          htmlFor={`file-upload-${salonId}`}
          className="cursor-pointer flex flex-col items-center"
        >
          {isUploading ? (
            <Loader className="w-8 h-8 animate-spin text-gray-400 mb-2" />
          ) : (
            <Upload className="w-8 h-8 text-gray-400 mb-2" />
          )}
          
          <div className="text-center">
            <p className="text-sm text-gray-600">
              {isUploading 
                ? 'Subiendo fotos...' 
                : dragOver 
                  ? 'Suelta las imágenes aquí'
                  : 'Arrastra imágenes o haz clic para seleccionar'
              }
            </p>
            <p className="text-xs text-gray-500 mt-1">
              PNG, JPG, WebP hasta 10MB cada una
            </p>
          </div>
        </label>
      </div>

      {/* Información adicional */}
      <div className="text-xs text-gray-500">
        <p>• La primera foto subida será marcada como principal automáticamente</p>
        <p>• Puedes subir múltiples fotos seleccionando varios archivos</p>
        <p>• Arrastra y suelta archivos para una experiencia más rápida</p>
      </div>
    </div>
  );
};

export default PhotoUploader;