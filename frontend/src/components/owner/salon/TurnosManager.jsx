import { useState, useEffect } from 'react';
import { Clock, Plus, Edit2, Trash2, DollarSign } from 'lucide-react';
import { useTurnos } from '../../../hooks/useTurnos';
import TurnoFormModal from './TurnoFormModal';

export default function TurnosManager({ salonId }) {
  const { turnos, loading, error, fetchTurnos, eliminarTurno } = useTurnos(salonId);
  const [showModal, setShowModal] = useState(false);
  const [turnoEditando, setTurnoEditando] = useState(null);
  const [turnoEliminar, setTurnoEliminar] = useState(null);

  useEffect(() => {
    if (salonId) {
      fetchTurnos();
    }
  }, [salonId, fetchTurnos]);

  const handleNuevoTurno = () => {
    setTurnoEditando(null);
    setShowModal(true);
  };

  const handleEditarTurno = (turno) => {
    setTurnoEditando(turno);
    setShowModal(true);
  };

  const handleEliminarTurno = async () => {
    if (!turnoEliminar) return;
    
    const result = await eliminarTurno(turnoEliminar.id);
    if (result.success) {
      setTurnoEliminar(null);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setTurnoEditando(null);
    fetchTurnos(); // Recargar turnos después de crear/editar
  };

  const diasSemanaMap = {
    0: 'Dom',
    1: 'Lun',
    2: 'Mar',
    3: 'Mié',
    4: 'Jue',
    5: 'Vie',
    6: 'Sáb'
  };

  const formatearDiasSemana = (diasJson) => {
    if (!diasJson) return 'Todos los días';
    
    const dias = typeof diasJson === 'string' ? JSON.parse(diasJson) : diasJson;
    
    if (dias.length === 7) return 'Todos los días';
    if (dias.length === 0) return 'Sin días';
    
    return dias.map(d => diasSemanaMap[d]).join(', ');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Turnos del Salón</h3>
          <p className="text-sm text-gray-600">
            Configura los horarios y precios de tus turnos
          </p>
        </div>
        <button
          onClick={handleNuevoTurno}
          className="flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Turno</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {turnos.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay turnos configurados
          </h3>
          <p className="text-gray-600 mb-4">
            Crea tu primer turno para que los clientes puedan reservar
          </p>
          <button
            onClick={handleNuevoTurno}
            className="inline-flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Primer Turno</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {turnos.map((turno) => (
            <div
              key={turno.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 text-lg">
                    {turno.nombre}
                  </h4>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <Clock className="w-4 h-4 mr-1" />
                    <span>{turno.hora_inicio} - {turno.hora_fin}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleEditarTurno(turno)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Editar turno"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setTurnoEliminar(turno)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Eliminar turno"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Precio:</span>
                  <span className="font-semibold text-emerald-600 flex items-center">
                    <DollarSign className="w-4 h-4" />
                    {turno.precio}
                  </span>
                </div>

                {turno.es_extendible && (
                  <div className="bg-blue-50 rounded-lg p-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-blue-700 font-medium">Extendible</span>
                      <span className="text-blue-600">
                        +${turno.precio_extension}/hora (máx {turno.horas_extension_max}h)
                      </span>
                    </div>
                  </div>
                )}

                <div className="text-xs text-gray-500 pt-2 border-t">
                  <span className="font-medium">Disponible:</span> {formatearDiasSemana(turno.dias_semana)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Formulario */}
      {showModal && (
        <TurnoFormModal
          salonId={salonId}
          turno={turnoEditando}
          onClose={handleCloseModal}
        />
      )}

      {/* Modal de Confirmación de Eliminación */}
      {turnoEliminar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              ¿Eliminar turno?
            </h3>
            <p className="text-gray-600 mb-6">
              ¿Estás seguro de que deseas eliminar el turno "{turnoEliminar.nombre}"? 
              Esta acción no se puede deshacer.
            </p>
            <div className="flex space-x-3 justify-end">
              <button
                onClick={() => setTurnoEliminar(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleEliminarTurno}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}