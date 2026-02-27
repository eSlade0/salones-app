import React, { useState } from 'react';
import { Loader } from 'lucide-react';
import { useSalonesPropietario } from '../../../hooks/useSalonesPropietario';
import SalonList from '../salon/SalonList';
import SalonForm from '../salon/SalonForm';
import SalonDetail from '../salon/SalonDetail';
import ErrorAlert from '../salon/ErrorAlert';
import { useServicios } from '../../../hooks/useServicios';
import { serviciosApi } from '../../../api/serviciosApi';
import { salonesApi } from '../../../api/salonesApi';

const MiSalon = ({ user }) => {
  const [view, setView] = useState('list'); // 'list', 'create', 'detail', 'edit'
  const [salonActual, setSalonActual] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const {
    salones,
    etiquetas,
    loading,
    error,
    crearSalon,
    actualizarSalon,
    eliminarSalon,
    obtenerSalonPorId,
    actualizarEtiquetasSalon,
    subirFotoSalon,
    subirMultiplesFotosSalon,
    eliminarFotoSalon,
    marcarFotoPrincipal,
    cargarSalones
  } = useSalonesPropietario();
  const {
    servicios,
    loading: loadingServicios
  } = useServicios();

  // Navegación entre vistas
  const handleViewChange = async (newView, salon = null) => {
    setView(newView);

    if (newView === 'detail' && salon) {
      // Obtener datos completos del salón con etiquetas y fotos
      const salonCompleto = await obtenerSalonPorId(salon.id);
      setSalonActual(salonCompleto);
    } else if (salon) {
      setSalonActual(salon);
    }
  };

  // Editar salón
  const handleEditSalon = (salon) => {
    setSalonActual(salon);
    setIsEditing(true);
    setView('create');
  };

  // Crear nuevo salón
  const handleCreateSalon = async (formData) => {
    const { etiquetas, servicios, ...salonData } = formData;
    const resultado = await crearSalon(salonData);

    if (resultado.success) {
      const newSalonId = resultado.salon.id;

      // Si hay etiquetas seleccionadas, actualizarlas
      if (etiquetas.length > 0) {
        await actualizarEtiquetasSalon(newSalonId, etiquetas);
      }

      // Si hay servicios seleccionados, guardarlos
      if (servicios && servicios.length > 0) {
        try {
          await serviciosApi.updateSalonServicios(newSalonId, servicios);
        } catch (error) {
          console.error('Error al guardar servicios:', error);
        }
      }

      // NO hacer setView('list') aquí - dejar que el wizard continúe
      // setView('list'); // COMENTADO para permitir wizard
      return { success: true, salon: resultado.salon }; // Retornar el salon con ID
    }

    return resultado;
  };

  // Actualizar salón existente
  const handleUpdateSalon = async (formData) => {
    const { etiquetas, servicios, ...salonData } = formData;
    const resultado = await actualizarSalon(salonActual.id, salonData);

    if (resultado.success) {
      // Actualizar etiquetas
      await actualizarEtiquetasSalon(salonActual.id, etiquetas);

      // Actualizar servicios (FIX: Ahora guardamos los servicios también al editar)
      if (servicios) {
        try {
          await serviciosApi.updateSalonServicios(salonActual.id, servicios);
        } catch (error) {
          console.error('Error al actualizar servicios:', error);
        }
      }

      // Recargar datos del salón y mostrar detalles
      const salonActualizado = await obtenerSalonPorId(salonActual.id);
      setSalonActual(salonActualizado);
      setIsEditing(false);
      setView('detail');
      return { success: true };
    }

    return resultado;
  };

  // Eliminar salón
  const handleDeleteSalon = async (salonId) => {
    const resultado = await eliminarSalon(salonId);
    if (resultado.success) {
      setView('list');
    }
    return resultado;
  };

  // Manejar subida de fotos
  const handlePhotoUpload = async (files, salonId) => {
    if (!files || files.length === 0) return { success: false };

    try {
      if (files.length === 1) {
        await subirFotoSalon(salonId, files[0]);
      } else {
        await subirMultiplesFotosSalon(salonId, files);
      }

      // Recargar datos del salón
      const salonActualizado = await obtenerSalonPorId(salonId);
      setSalonActual(salonActualizado);

      // Recargar lista completa para actualizar la card
      await cargarSalones();

      return { success: true };
    } catch (error) {
      console.error('Error al subir fotos:', error);
      return { success: false, error: error.message };
    }
  };

  // Componente de loading
  if (loading || loadingServicios) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando tus salones...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {error && <ErrorAlert message={error} onRetry={cargarSalones} />}

      {view === 'list' && (
        <SalonList
          salones={salones}
          onViewDetail={(salon) => handleViewChange('detail', salon)}
          onCreateNew={() => {
            setIsEditing(false);
            handleViewChange('create');
          }}
          isEmpty={salones.length === 0}
        />
      )}

      {view === 'create' && (
        <SalonForm
          salon={isEditing ? salonActual : null}
          etiquetas={etiquetas}
          serviciosDisponibles={servicios}
          isEditing={isEditing}
          onSubmit={isEditing ? handleUpdateSalon : handleCreateSalon}
          onCancel={() => {
            if (isEditing) {
              setIsEditing(false);
              handleViewChange('detail', salonActual);
            } else {
              handleViewChange('list');
            }
          }}
          onSuccess={async () => {
            await cargarSalones(); // Recargar lista al terminar wizard
            handleViewChange('list');
          }}
        />
      )}

      {view === 'detail' && (
        <SalonDetail
          salon={salonActual}
          onEdit={() => handleEditSalon(salonActual)}
          onDelete={handleDeleteSalon}
          onBack={() => handleViewChange('list')}
          onPhotoUpload={handlePhotoUpload}
          onDeletePhoto={eliminarFotoSalon}
          onSetMainPhoto={marcarFotoPrincipal}
          onUpdateDescuento={async (descuentoData) => {
            await salonesApi.updateDescuento(salonActual.id, descuentoData);
            const salonActualizado = await obtenerSalonPorId(salonActual.id);
            setSalonActual(salonActualizado);
            await cargarSalones();
          }}
        />
      )}
    </div>
  );
};

export default MiSalon;