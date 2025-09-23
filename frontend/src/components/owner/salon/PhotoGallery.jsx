import React, { useState } from 'react';
import { Image, Star, Trash2 } from 'lucide-react';

const PhotoGallery = ({ salon, onDeletePhoto, onSetMainPhoto }) => {
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);
  const [settingMainPhotoId, setSettingMainPhotoId] = useState(null);

  if (!salon.fotos || salon.fotos.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">No hay fotos subidas</p>
        <p className="text-sm text-gray-400 mt-2">
          Sube algunas fotos para mostrar tu salón de eventos
        </p>
      </div>
    );
  }

  const handleDeletePhoto = async (fotoId) => {
    setDeletingPhotoId(fotoId);
    try {
      await onDeletePhoto(salon.id, fotoId);
    } catch (error) {
      console.error('Error al eliminar foto:', error);
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const handleSetMainPhoto = async (fotoId) => {
    setSettingMainPhotoId(fotoId);
    try {
      await onSetMainPhoto(salon.id, fotoId);
    } catch (error) {
      console.error('Error al marcar foto como principal:', error);
    } finally {
      setSettingMainPhotoId(null);
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {salon.fotos.map((foto) => (
        <PhotoCard
          key={foto.id}
          foto={foto}
          isDeleting={deletingPhotoId === foto.id}
          isSettingMain={settingMainPhotoId === foto.id}
          onDelete={() => handleDeletePhoto(foto.id)}
          onSetMain={() => handleSetMainPhoto(foto.id)}
        />
      ))}
    </div>
  );
};

const PhotoCard = ({ 
  foto, 
  isDeleting, 
  isSettingMain, 
  onDelete, 
  onSetMain 
}) => {
  return (
    <div className="relative group">
      <img
        src={foto.url}
        alt="Foto del salón"
        className="w-full h-32 object-cover rounded-lg border shadow-sm"
      />
      
      {/* Indicador de foto principal */}
      {foto.es_principal && (
        <div className="absolute top-2 left-2 bg-emerald-600 text-white text-xs px-2 py-1 rounded shadow-sm">
          Principal
        </div>
      )}
      
      {/* Loading overlay */}
      {(isDeleting || isSettingMain) && (
        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
        </div>
      )}
      
      {/* Botones de acción */}
      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 rounded-lg flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100">
        {!foto.es_principal && (
          <button
            onClick={onSetMain}
            disabled={isSettingMain || isDeleting}
            className="bg-white text-gray-800 p-2 rounded-full hover:bg-gray-100 transition-colors shadow-lg disabled:opacity-50"
            title="Marcar como principal"
          >
            <Star className="w-4 h-4" />
          </button>
        )}
        
        <button
          onClick={onDelete}
          disabled={isDeleting || isSettingMain}
          className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors shadow-lg disabled:opacity-50"
          title="Eliminar foto"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default PhotoGallery;