import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useTurnos } from '../../../hooks/useTurnos';

export default function TurnoFormModal({ salonId, turno = null, onClose }) {
  const { crearTurno, actualizarTurno } = useTurnos(salonId);
  const isEditing = !!turno;

  const [formData, setFormData] = useState({
    nombre: '',
    hora_inicio: '',
    hora_fin: '',
    precio: '',
    es_extendible: false,
    precio_extension: '',
    horas_extension_max: '',
    dias_semana: [0, 1, 2, 3, 4, 5, 6]
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (turno) {
      const diasSemana = typeof turno.dias_semana === 'string' 
        ? JSON.parse(turno.dias_semana) 
        : turno.dias_semana || [];
      
      setFormData({
        nombre: turno.nombre || '',
        hora_inicio: turno.hora_inicio || '',
        hora_fin: turno.hora_fin || '',
        precio: turno.precio?.toString() || '',
        es_extendible: turno.es_extendible || false,
        precio_extension: turno.precio_extension?.toString() || '',
        horas_extension_max: turno.horas_extension_max?.toString() || '',
        dias_semana: diasSemana
      });
    }
  }, [turno]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDiaToggle = (dia) => {
    setFormData(prev => ({
      ...prev,
      dias_semana: prev.dias_semana.includes(dia)
        ? prev.dias_semana.filter(d => d !== dia)
        : [...prev.dias_semana, dia].sort((a, b) => a - b)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (formData.hora_inicio >= formData.hora_fin) {
        setError('La hora de fin debe ser posterior a la hora de inicio');
        setSubmitting(false);
        return;
      }

      if (formData.dias_semana.length === 0) {
        setError('Debes seleccionar al menos un día de la semana');
        setSubmitting(false);
        return;
      }

      const turnoData = {
        nombre: formData.nombre,
        hora_inicio: formData.hora_inicio,
        hora_fin: formData.hora_fin,
        precio: parseFloat(formData.precio),
        es_extendible: formData.es_extendible,
        precio_extension: formData.es_extendible ? parseFloat(formData.precio_extension) : null,
        horas_extension_max: formData.es_extendible ? parseInt(formData.horas_extension_max) : 0,
        dias_semana: formData.dias_semana
      };

      const result = isEditing 
        ? await actualizarTurno(turno.id, turnoData)
        : await crearTurno(turnoData);

      if (result.success) {
        onClose();
      } else {
        setError(result.error || 'Error al guardar el turno');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const diasSemana = [
    { value: 0, label: 'Dom' },
    { value: 1, label: 'Lun' },
    { value: 2, label: 'Mar' },
    { value: 3, label: 'Mié' },
    { value: 4, label: 'Jue' },
    { value: 5, label: 'Vie' },
    { value: 6, label: 'Sáb' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isEditing ? 'Editar Turno' : 'Nuevo Turno'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre del Turno *
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              placeholder="Ej: Turno Mañana, Turno Noche"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hora Inicio *</label>
              <input
                type="time"
                name="hora_inicio"
                value={formData.hora_inicio}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hora Fin *</label>
              <input
                type="time"
                name="hora_fin"
                value={formData.hora_fin}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Precio *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                name="precio"
                value={formData.precio}
                onChange={handleChange}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                placeholder="0.00"
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Días Disponibles *</label>
            <div className="grid grid-cols-7 gap-2">
              {diasSemana.map((dia) => (
                <button
                  key={dia.value}
                  type="button"
                  onClick={() => handleDiaToggle(dia.value)}
                  className={`py-2 px-1 rounded-lg text-sm font-medium transition-colors ${
                    formData.dias_semana.includes(dia.value)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {dia.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="flex items-center space-x-2 mb-4">
              <input
                type="checkbox"
                name="es_extendible"
                checked={formData.es_extendible}
                onChange={handleChange}
                className="w-4 h-4 text-emerald-600 border-gray-300 rounded"
              />
              <label className="text-sm font-medium text-gray-700">
                Permitir extensión de horario
              </label>
            </div>

            {formData.es_extendible && (
              <div className="grid grid-cols-2 gap-4 ml-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Precio por Hora Extra
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                    <input
                      type="number"
                      name="precio_extension"
                      value={formData.precio_extension}
                      onChange={handleChange}
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Máximo Horas Extra
                  </label>
                  <input
                    type="number"
                    name="horas_extension_max"
                    value={formData.horas_extension_max}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Ej: 2"
                    min="1"
                    max="12"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Turno'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}