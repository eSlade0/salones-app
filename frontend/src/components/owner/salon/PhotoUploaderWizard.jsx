import React, { useState, useEffect } from 'react';
import { Upload, Loader, Image as ImageIcon, X } from 'lucide-react';

const PhotoUploaderWizard = ({ salonId }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [error, setError] = useState(null);

  // Cargar fotos existentes al montar el componente
  useEffect(() => {
    const fetchExistingPhotos = async () => {
      try {
        const token = localStorage.getItem('token');
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
        const baseUrl = apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`;
        
        // Obtener el salón completo con sus fotos
        const response = await fetch(
          `${baseUrl}/salones/${salonId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          // Extraer las fotos del salón
          setUploadedPhotos(data.fotos || []);
        }
      } catch (error) {
        console.error('Error al cargar fotos existentes:', error);
      }
    };

    if (salonId) {
      fetchExistingPhotos();
    }
  }, [salonId]);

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
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      
      // Construir el endpoint correctamente
      // Si apiUrl ya termina en /api, no lo agregamos de nuevo
      const baseUrl = apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`;
      let endpoint = `${baseUrl}/salones/${salonId}/fotos`;
      
      console.log('Subiendo fotos a:', endpoint);
      console.log('Archivos a subir:', files.length);
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      // Verificar el tipo de contenido de la respuesta
      const contentType = response.headers.get('content-type');
      console.log('Content-Type:', contentType);

      if (!response.ok) {
        // Intentar leer la respuesta como texto primero
        const responseText = await response.text();
        console.error('Response text:', responseText);
        
        // Si es JSON, parsearlo
        if (contentType && contentType.includes('application/json')) {
          try {
            const errorData = JSON.parse(responseText);
            throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
          } catch (parseError) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
          }
        } else {
          // Si no es JSON, mostrar el error genérico
          throw new Error(`Error ${response.status}: El servidor devolvió una respuesta HTML. Verifica que el endpoint exista.`);
        }
      }

      // Leer la respuesta exitosa
      const responseText = await response.text();
      
      if (contentType && contentType.includes('application/json')) {
        const result = JSON.parse(responseText);
        console.log('Fotos subidas exitosamente:', result);
        
        // Agregar fotos subidas a la lista
        if (result.fotos) {
          setUploadedPhotos(prev => [...prev, ...result.fotos]);
        } else if (Array.isArray(result)) {
          setUploadedPhotos(prev => [...prev, ...result]);
        }
      } else {
        throw new Error('El servidor no devolvió JSON. Verifica la configuración del backend.');
      }
      
    } catch (error) {
      console.error('Error completo:', error);
      setError(error.message || 'Error desconocido al subir fotos');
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
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      const baseUrl = apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`;
      
      const response = await fetch(
        `${baseUrl}/salones/${salonId}/fotos/${fotoId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setUploadedPhotos(prev => prev.filter(foto => foto.id !== fotoId));
      } else {
        const errorData = await response.json();
        console.error('Error al eliminar:', errorData);
        setError(errorData.message || 'Error al eliminar la foto');
      }
    } catch (error) {
      console.error('Error al eliminar foto:', error);
      setError('Error al eliminar la foto');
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
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <div className="flex-shrink-0">
              <X className="w-5 h-5 text-red-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800 mb-1">Error al subir fotos</p>
              <p className="text-sm text-red-700">{error}</p>
              <p className="text-xs text-red-600 mt-2">
                💡 Verifica la consola del navegador para más detalles
              </p>
            </div>
            <button
              onClick={() => setError(null)}
              className="flex-shrink-0 text-red-400 hover:text-red-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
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

      {/* Debug info (solo en desarrollo) */}
      {import.meta.env.DEV && (
        <div className="bg-gray-100 border border-gray-300 rounded p-3 text-xs font-mono">
          <p><strong>Debug Info:</strong></p>
          <p>Salon ID: {salonId}</p>
          <p>VITE_API_URL: {import.meta.env.VITE_API_URL || 'http://localhost:4000'}</p>
          <p>Base URL: {(import.meta.env.VITE_API_URL || 'http://localhost:4000').endsWith('/api') ? (import.meta.env.VITE_API_URL || 'http://localhost:4000') : `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api`}</p>
          <p>Endpoint completo: {`${(import.meta.env.VITE_API_URL || 'http://localhost:4000').endsWith('/api') ? (import.meta.env.VITE_API_URL || 'http://localhost:4000') : `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api`}/salones/${salonId}/fotos`}</p>
        </div>
      )}
    </div>
  );
};

export default PhotoUploaderWizard;