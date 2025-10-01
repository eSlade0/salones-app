import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';
import { useReservasPropietario } from '../../hooks/useReservasPropietario';

const Calendario = ({ user }) => {
  const [fechaActual, setFechaActual] = useState(new Date());
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  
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
        <button
          onClick={irAHoy}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          Hoy
        </button>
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
            
            return (
              <div
                key={index}
                className={`bg-white p-2 min-h-[120px] ${
                  dia.esDelMes ? '' : 'bg-gray-50 text-gray-400'
                } ${esHoy(dia.fecha) ? 'ring-2 ring-emerald-500' : ''}`}
              >
                <div className={`text-sm font-medium mb-1 ${
                  esHoy(dia.fecha) ? 'text-emerald-600' : ''
                }`}>
                  {dia.numero}
                </div>
                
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
    </div>
  );
};

export default Calendario;