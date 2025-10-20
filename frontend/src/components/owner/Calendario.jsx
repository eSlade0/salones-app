import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock, X, Lock, Unlock } from 'lucide-react';
import { useReservasPropietario } from '../../hooks/useReservasPropietario';
import { diasBloqueadosApi } from '../../api/diasBloqueadosApi';

const Calendario = ({ user }) => {
  const [fechaActual, setFechaActual] = useState(new Date());
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [diasBloqueados, setDiasBloqueados] = useState([]);
  const [loadingBloqueados, setLoadingBloqueados] = useState(false);
  const [salonSeleccionado, setSalonSeleccionado] = useState(null);
  const [showBloquearModal, setShowBloquearModal] = useState(false);
  const [fechaParaBloquear, setFechaParaBloquear] = useState(null);
  const [motivoBloqueo, setMotivoBloqueo] = useState('');
  
  const { reservas, loading } = useReservasPropietario();

  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  // Colores por estado
  const estadoColores = {
    confirmada: 'bg-green-500',
    pendiente: 'bg-yellow-500',
    cancelada: 'bg-red-500',
    completada: 'bg-blue-500'
  };

  const estadoBorderColores = {
    confirmada: 'border-green-300',
    pendiente: 'border-yellow-300',
    cancelada: 'border-red-300',
    completada: 'border-blue-300'
  };

  const estadoBgColores = {
    confirmada: 'bg-green-100',
    pendiente: 'bg-yellow-100',
    cancelada: 'bg-red-100',
    completada: 'bg-blue-100'
  };

  const estadoTextColores = {
    confirmada: 'text-green-800',
    pendiente: 'text-yellow-800',
    cancelada: 'text-red-800',
    completada: 'text-blue-800'
  };

  // Navegación del calendario
  const mesAnterior = () => {
    setFechaActual(new Date(fechaActual.getFullYear(), fechaActual.getMonth() - 1, 1));
  };

  const mesSiguiente = () => {
    setFechaActual(new Date(fechaActual.getFullYear(), fechaActual.getMonth() + 1, 1));
  };

  const irAHoy = () => {
    setFechaActual(new Date());
  };

  // Obtener días del mes
  const obtenerDiasDelMes = useMemo(() => {
    const año = fechaActual.getFullYear();
    const mes = fechaActual.getMonth();
    
    const primerDia = new Date(año, mes, 1);
    const ultimoDia = new Date(año, mes + 1, 0);
    
    const diasAnteriores = [];
    for (let i = primerDia.getDay() - 1; i >= 0; i--) {
      const fecha = new Date(año, mes, -i);
      diasAnteriores.push({
        fecha,
        esDelMes: false,
        numero: fecha.getDate()
      });
    }
    
    const diasDelMes = [];
    for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
      const fecha = new Date(año, mes, dia);
      diasDelMes.push({
        fecha,
        esDelMes: true,
        numero: dia
      });
    }
    
    const totalCeldas = Math.ceil((diasAnteriores.length + diasDelMes.length) / 7) * 7;
    const diasSiguientes = [];
    const diasRestantes = totalCeldas - diasAnteriores.length - diasDelMes.length;
    
    for (let i = 1; i <= diasRestantes; i++) {
      const fecha = new Date(año, mes + 1, i);
      diasSiguientes.push({
        fecha,
        esDelMes: false,
        numero: fecha.getDate()
      });
    }
    
    return [...diasAnteriores, ...diasDelMes, ...diasSiguientes];
  }, [fechaActual]);

  // Obtener eventos de un día específico
  const obtenerEventosDelDia = (fecha) => {
    const fechaStr = fecha.toISOString().split('T')[0];
    return reservas.filter(reserva => {
      const reservaFecha = new Date(reserva.fecha_evento).toISOString().split('T')[0];
      return reservaFecha === fechaStr;
    });
  };

  // Verificar si es hoy
  const esHoy = (fecha) => {
    const hoy = new Date();
    return fecha.toDateString() === hoy.toDateString();
  };

  const verDetallesEvento = (evento) => {
    setEventoSeleccionado(evento);
    setMostrarModal(true);
  };

  // Cargar días bloqueados
  const cargarDiasBloqueados = async () => {
    setLoadingBloqueados(true);
    try {
      const response = await diasBloqueadosApi.getDiasBloqueadosByPropietario();
      setDiasBloqueados(response.diasBloqueados || []);
    } catch (error) {
      console.error('Error al cargar días bloqueados:', error);
    } finally {
      setLoadingBloqueados(false);
    }
  };

  // Verificar si un día está bloqueado
  const esDiaBloqueado = (fecha) => {
    const fechaStr = fecha.toISOString().split('T')[0];
    return diasBloqueados.some(dia => {
      const diaFecha = new Date(dia.fecha).toISOString().split('T')[0];
      return diaFecha === fechaStr;
    });
  };

  // Obtener información del día bloqueado
  const getDiaBloqueado = (fecha) => {
    const fechaStr = fecha.toISOString().split('T')[0];
    return diasBloqueados.find(dia => {
      const diaFecha = new Date(dia.fecha).toISOString().split('T')[0];
      return diaFecha === fechaStr;
    });
  };

  // Abrir modal para bloquear día
  const abrirModalBloquear = (fecha) => {
    if (!salonSeleccionado) {
      alert('Por favor selecciona un salón primero');
      return;
    }

    const diaBloqueado = getDiaBloqueado(fecha);
    
    if (diaBloqueado) {
      // Si ya está bloqueado, desbloquear directamente
      desbloquearDia(diaBloqueado.id);
    } else {
      // Si no está bloqueado, abrir modal para bloquear
      setFechaParaBloquear(fecha);
      setMotivoBloqueo('');
      setShowBloquearModal(true);
    }
  };

  // Bloquear día con motivo
  const bloquearDia = async () => {
    if (!fechaParaBloquear || !salonSeleccionado) return;

    const fechaStr = fechaParaBloquear.toISOString().split('T')[0];
    const motivo = motivoBloqueo.trim() || null;

    try {
      const response = await diasBloqueadosApi.createDiaBloqueado(
        salonSeleccionado.id, 
        fechaStr, 
        motivo
      );
      setDiasBloqueados(prev => [...prev, response.diaBloqueado]);
      setShowBloquearModal(false);
      setFechaParaBloquear(null);
      setMotivoBloqueo('');
    } catch (error) {
      console.error('Error al bloquear el día:', error);
      alert('Error al bloquear el día: ' + error.message);
    }
  };

  // Desbloquear día
  const desbloquearDia = async (diaBloqueadoId) => {
    try {
      await diasBloqueadosApi.deleteDiaBloqueado(diaBloqueadoId);
      setDiasBloqueados(prev => prev.filter(dia => dia.id !== diaBloqueadoId));
    } catch (error) {
      console.error('Error al desbloquear el día:', error);
      alert('Error al desbloquear el día: ' + error.message);
    }
  };

  // Cerrar modal
  const cerrarModalBloquear = () => {
    setShowBloquearModal(false);
    setFechaParaBloquear(null);
    setMotivoBloqueo('');
  };

  // Cargar días bloqueados al montar el componente
  useEffect(() => {
    cargarDiasBloqueados();
  }, []);

  // Obtener salones únicos de las reservas
  const salones = useMemo(() => {
    const salonesUnicos = new Map();
    reservas.forEach(reserva => {
      if (!salonesUnicos.has(reserva.salon_id)) {
        salonesUnicos.set(reserva.salon_id, {
          id: reserva.salon_id,
          nombre: reserva.salon_nombre
        });
      }
    });
    return Array.from(salonesUnicos.values());
  }, [reservas]);

  // Seleccionar el primer salón por defecto
  useEffect(() => {
    if (salones.length > 0 && !salonSeleccionado) {
      setSalonSeleccionado(salones[0]);
    }
  }, [salones, salonSeleccionado]);

  // Calcular estadísticas del mes
  const estadisticasMes = useMemo(() => {
    const año = fechaActual.getFullYear();
    const mes = fechaActual.getMonth();
    
    const reservasMes = reservas.filter(r => {
      const fecha = new Date(r.fecha_evento);
      return fecha.getFullYear() === año && fecha.getMonth() === mes;
    });

    const diasOcupados = new Set(reservasMes.map(r => 
      new Date(r.fecha_evento).toISOString().split('T')[0]
    )).size;

    const ultimoDia = new Date(año, mes + 1, 0).getDate();
    const diasDisponibles = ultimoDia - diasOcupados;

    const pendientes = reservasMes.filter(r => r.estado === 'pendiente').length;
    const confirmadas = reservasMes.filter(r => r.estado === 'confirmada').length;

    const tasaOcupacion = ultimoDia > 0 ? Math.round((diasOcupados / ultimoDia) * 100) : 0;

    return {
      diasOcupados,
      diasDisponibles,
      pendientes,
      tasaOcupacion
    };
  }, [reservas, fechaActual]);

  const dias = obtenerDiasDelMes;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calendario de Ocupación</h1>
          <p className="text-gray-600">Vista general de la disponibilidad de tus salones</p>
        </div>
        <div className="flex items-center space-x-4">
          {salones.length > 0 && (
            <select
              value={salonSeleccionado?.id || ''}
              onChange={(e) => {
                const salon = salones.find(s => s.id === parseInt(e.target.value));
                setSalonSeleccionado(salon);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {salones.map(salon => (
                <option key={salon.id} value={salon.id}>
                  {salon.nombre}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={irAHoy}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            Hoy
          </button>
        </div>
      </div>

      {/* Controles del Calendario */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={mesAnterior}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-semibold text-gray-900">
              {meses[fechaActual.getMonth()]} {fechaActual.getFullYear()}
            </h2>
            <button
              onClick={mesSiguiente}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Leyenda */}
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Confirmada</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Pendiente</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Completada</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Bloqueado</span>
            </div>
          </div>
        </div>

        {/* Días de la semana */}
        <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden mb-px">
          {diasSemana.map((dia) => (
            <div key={dia} className="bg-gray-50 p-3 text-center font-medium text-gray-700">
              {dia}
            </div>
          ))}
        </div>

        {/* Calendario */}
        <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden">
          {dias.map((dia, index) => {
            const eventosDelDia = obtenerEventosDelDia(dia.fecha);
            const diaBloqueado = esDiaBloqueado(dia.fecha);
            const infoDiaBloqueado = getDiaBloqueado(dia.fecha);
            
            return (
              <div
                key={index}
                className={`bg-white p-2 min-h-[120px] relative ${
                  dia.esDelMes ? '' : 'bg-gray-50 text-gray-400'
                } ${esHoy(dia.fecha) ? 'ring-2 ring-emerald-500' : ''} ${
                  diaBloqueado ? 'bg-red-50' : ''
                }`}
              >
                <div className={`text-sm font-medium mb-1 flex items-center justify-between ${
                  esHoy(dia.fecha) ? 'text-emerald-600' : ''
                }`}>
                  <span>{dia.numero}</span>
                  {dia.esDelMes && salonSeleccionado && (
                    <button
                      onClick={() => abrirModalBloquear(dia.fecha)}
                      className={`p-1 rounded-full hover:bg-gray-200 transition-colors ${
                        diaBloqueado ? 'text-red-600' : 'text-gray-400'
                      }`}
                      title={diaBloqueado ? 'Desbloquear día' : 'Bloquear día'}
                    >
                      {diaBloqueado ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    </button>
                  )}
                </div>
                
                {/* Indicador de día bloqueado */}
                {diaBloqueado && (
                  <div className="mb-2 p-1 bg-red-100 border border-red-200 rounded text-xs text-red-800">
                    <div className="flex items-center">
                      <Lock className="w-3 h-3 mr-1" />
                      <span className="truncate">
                        {infoDiaBloqueado?.motivo || 'Bloqueado'}
                      </span>
                    </div>
                  </div>
                )}
                
                {/* Eventos del día */}
                <div className="space-y-1">
                  {eventosDelDia.slice(0, 2).map((evento) => (
                    <button
                      key={evento.id}
                      onClick={() => verDetallesEvento(evento)}
                      className={`w-full text-left p-1 rounded text-xs border ${
                        estadoBgColores[evento.estado]
                      } ${
                        estadoBorderColores[evento.estado]
                      } ${
                        estadoTextColores[evento.estado]
                      } hover:opacity-80 transition-opacity`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="truncate flex-1">{evento.salon_nombre}</span>
                        <div className={`w-2 h-2 rounded-full ml-1 ${estadoColores[evento.estado]}`}></div>
                      </div>
                      <div className="text-xs opacity-75 flex items-center mt-0.5">
                        <Clock className="w-3 h-3 mr-1" />
                        {evento.hora_inicio?.slice(0, 5)}
                      </div>
                    </button>
                  ))}
                  
                  {eventosDelDia.length > 2 && (
                    <div className="text-xs text-gray-500 text-center">
                      +{eventosDelDia.length - 2} más
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Resumen del mes */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Días Ocupados</p>
              <p className="text-2xl font-bold text-gray-900">{estadisticasMes.diasOcupados}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <div className="w-6 h-6 bg-red-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Días Disponibles</p>
              <p className="text-2xl font-bold text-gray-900">{estadisticasMes.diasDisponibles}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <div className="w-6 h-6 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Reservas Pendientes</p>
              <p className="text-2xl font-bold text-gray-900">{estadisticasMes.pendientes}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <div className="w-6 h-6 bg-yellow-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tasa de Ocupación</p>
              <p className="text-2xl font-bold text-gray-900">{estadisticasMes.tasaOcupacion}%</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <div className="w-6 h-6 bg-blue-500 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Detalles del Evento */}
      {mostrarModal && eventoSeleccionado && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Detalles de la Reserva</h2>
                <button
                  onClick={() => setMostrarModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-sm text-gray-500">Salón</span>
                  <p className="font-medium text-gray-900">{eventoSeleccionado.salon_nombre}</p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Cliente</span>
                  <p className="font-medium text-gray-900">{eventoSeleccionado.cliente_nombre}</p>
                </div>

                {eventoSeleccionado.cliente_email && (
                  <div>
                    <span className="text-sm text-gray-500">Email</span>
                    <p className="font-medium text-gray-900">{eventoSeleccionado.cliente_email}</p>
                  </div>
                )}

                {eventoSeleccionado.cliente_telefono && (
                  <div>
                    <span className="text-sm text-gray-500">Teléfono</span>
                    <p className="font-medium text-gray-900">{eventoSeleccionado.cliente_telefono}</p>
                  </div>
                )}

                <div>
                  <span className="text-sm text-gray-500">Fecha</span>
                  <p className="font-medium text-gray-900">
                    {new Date(eventoSeleccionado.fecha_evento).toLocaleDateString('es-AR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Horario</span>
                  <p className="font-medium text-gray-900 flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    {eventoSeleccionado.hora_inicio?.slice(0, 5)} - {eventoSeleccionado.hora_fin?.slice(0, 5)}
                  </p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Precio</span>
                  <p className="font-medium text-emerald-600 text-lg">
                    ${parseFloat(eventoSeleccionado.precio_total).toLocaleString('es-AR')}
                  </p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Estado</span>
                  <div className="flex items-center mt-1">
                    <div className={`w-3 h-3 rounded-full mr-2 ${estadoColores[eventoSeleccionado.estado]}`}></div>
                    <span className="font-medium capitalize">{eventoSeleccionado.estado}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setMostrarModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para bloquear día */}
      {showBloquearModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Bloquear Día</h2>
                <p className="text-gray-600 mt-1">
                  {fechaParaBloquear && new Date(fechaParaBloquear).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <button 
                onClick={cerrarModalBloquear}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo del bloqueo (opcional)
                </label>
                <textarea
                  value={motivoBloqueo}
                  onChange={(e) => setMotivoBloqueo(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                  rows="3"
                  placeholder="Ej: Mantenimiento, Refacciones, Evento privado..."
                  maxLength="200"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {motivoBloqueo.length}/200 caracteres
                </p>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-red-900 mb-1">¿Qué significa bloquear un día?</h3>
                    <p className="text-sm text-red-800">
                      Los usuarios no podrán hacer reservas en este día. Es útil para mantenimiento, 
                      refacciones o eventos privados.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={cerrarModalBloquear}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={bloquearDia}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  Bloquear Día
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendario;