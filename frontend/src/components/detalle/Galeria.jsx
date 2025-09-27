import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Galeria({ imagenes = [] }) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Si no hay imágenes, mostrar placeholder
  if (!imagenes || imagenes.length === 0) {
    return (
      <div className="w-full h-80 bg-gray-200 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">No hay imágenes disponibles</p>
      </div>
    );
  }

  const openModal = (index) => {
    setSelectedImageIndex(index);
    setIsModalOpen(true);
    // Solo prevenir scroll
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsModalOpen(false);
    // Restaurar scroll
    document.body.style.overflow = 'auto';
  };

  const goToPrevious = () => {
    setSelectedImageIndex((prev) => 
      prev === 0 ? imagenes.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setSelectedImageIndex((prev) => 
      prev === imagenes.length - 1 ? 0 : prev + 1
    );
  };

  // Manejar teclas
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') goToPrevious();
    if (e.key === 'ArrowRight') goToNext();
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 h-80 overflow-hidden">
        {/* Imagen principal */}
        <div 
          className="md:col-span-2 cursor-pointer group relative overflow-hidden rounded-l-lg h-full"
          onClick={() => openModal(0)}
        >
          <img 
            src={imagenes[0]} 
            alt="Imagen principal del salón" 
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" 
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300"></div>
        </div>

        {/* Thumbnails derecha */}
        <div className="flex flex-col gap-2 h-full min-h-0">
          {/* Primera thumbnail */}
          {imagenes.length > 1 && (
            <div 
              className="cursor-pointer group relative overflow-hidden rounded-tr-lg"
              style={{ height: '50%', minHeight: '150px' }}
              onClick={() => openModal(1)}
            >
              <img 
                src={imagenes[1]} 
                alt="Imagen 2 del salón" 
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" 
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300"></div>
            </div>
          )}

          {/* Segunda thumbnail con contador si hay más imágenes */}
          {imagenes.length > 2 && (
            <div 
              className="cursor-pointer group relative overflow-hidden rounded-br-lg"
              style={{ height: '50%', minHeight: '150px' }}
              onClick={() => openModal(2)}
            >
              <img 
                src={imagenes[2]} 
                alt="Imagen 3 del salón" 
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" 
              />
              
              {/* Overlay con contador si hay más de 3 imágenes */}
              {imagenes.length > 3 && (
                <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center transition-all duration-300 group-hover:bg-opacity-70">
                  <span className="text-white text-2xl font-bold">
                    +{imagenes.length - 3}
                  </span>
                </div>
              )}
              
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
            </div>
          )}

          {/* Si solo hay 2 imágenes */}
          {imagenes.length === 2 && (
            <div 
              className="cursor-pointer group relative overflow-hidden rounded-br-lg"
              style={{ height: '50%', minHeight: '150px' }}
              onClick={() => openModal(1)}
            >
              <img 
                src={imagenes[1]} 
                alt="Imagen 2 del salón" 
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" 
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300"></div>
            </div>
          )}

          {/* Si no hay segunda imagen, mostrar placeholder */}
          {imagenes.length === 1 && (
            <div 
              className="bg-gray-200 rounded-br-lg flex items-center justify-center"
              style={{ height: '50%', minHeight: '150px' }}
            >
              <span className="text-gray-400 text-sm">Sin más imágenes</span>
            </div>
          )}
        </div>
      </div>

      {/* Modal para ver imagen completa */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-95 z-50"
          onClick={closeModal}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <div className="h-full w-full flex items-center justify-center p-4">
            {/* Botón cerrar */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-white hover:text-gray-300 bg-black bg-opacity-70 hover:bg-opacity-90 rounded-full p-3 transition-all duration-200 z-10"
            >
              <X size={24} />
            </button>

            {/* Botones de navegación */}
            {imagenes.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevious();
                  }}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 bg-black bg-opacity-70 hover:bg-opacity-90 rounded-full p-3 transition-all duration-200 z-10"
                >
                  <ChevronLeft size={32} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNext();
                  }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 bg-black bg-opacity-70 hover:bg-opacity-90 rounded-full p-3 transition-all duration-200 z-10"
                >
                  <ChevronRight size={32} />
                </button>
              </>
            )}

            {/* Imagen en modal */}
            <div className="max-w-6xl max-h-full flex items-center justify-center">
              <img
                src={imagenes[selectedImageIndex]}
                alt={`Imagen ${selectedImageIndex + 1} del salón`}
                className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* Contador en modal */}
            <div 
              className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-white bg-black bg-opacity-80 px-4 py-2 rounded-full text-sm font-medium z-10"
            >
              {selectedImageIndex + 1} de {imagenes.length}
            </div>

            {/* Thumbnails en modal para navegación rápida */}
            {imagenes.length > 1 && (
              <div 
                className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex gap-2 max-w-2xl overflow-x-auto p-2 z-10"
              >
                {imagenes.slice(0, 10).map((imagen, index) => (
                  <div
                    key={index}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden cursor-pointer border-2 transition-all duration-200 ${
                      selectedImageIndex === index 
                        ? 'border-white scale-110 shadow-lg' 
                        : 'border-transparent opacity-70 hover:opacity-100 hover:border-gray-300 hover:scale-105'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedImageIndex(index);
                    }}
                  >
                    <img
                      src={imagen}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
                {imagenes.length > 10 && (
                  <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-black bg-opacity-70 flex items-center justify-center text-white text-xs font-bold border border-gray-400">
                    +{imagenes.length - 10}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}