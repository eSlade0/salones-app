import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Eye, Clock } from 'lucide-react';

const Calendario = ({ user }) => {
  const [fechaActual, setFechaActual] = useState(new Date());
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);

  // Datos simulados de eventos/reservas
  const eventos = [
    {
      id: 1,
      fecha: '2024-12-15',
      titulo: 'Cumpleaños',
      cliente: 'María González',
      horaInicio: '19:00',
      horaFin: '23:00',
      estado: 'confirmado',
      tipo: 'cumpleanos'
    },
    {
      id: 2,
      fecha: '2024-12-20',
      titulo: 'Reunión Empresarial',
      cliente: 'Carlos Ruiz',
      horaInicio: '14:00',
      horaFin: '18:00',
      estado: 'pendiente',
      tipo: 'empresarial'
    },
    {
      id: 3,
      fecha: '2024-12-22',
      titulo: 'Boda',
      cliente: 'Ana Martín',
      horaInicio: '16:00',
      horaFin: '02:00',
      estado: 'confirmado',
      tipo: 'boda'
    },
    {
      id: 4,
      fecha: '2024-12-25',
      titulo: 'Navidad',
      cliente: 'Familia Pérez',
      horaInicio: '20:00',
      horaFin: '01:00',
      estado: 'confirmado',
      tipo: 'familiar'
    }
  ];

  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  // Colores por tipo de evento
  const coloresEvento = {
    cumpleanos: 'bg-pink-100 border-pink-300 text-pink-800',
    empresarial: 'bg-blue-100 border-blue-300 text-blue-800',
    boda: 'bg-purple-100 border-purple-300 text-purple-800',
    familiar: 'bg-green-100 border-green-300 text-green-800'
  };

  const estadoColores = {
    confirmado: 'bg-green-500',
    pendiente: 'bg-yellow-500',
    cancelado: 'bg-red-500'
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
  const obtenerDiasDelMes = () => {
    const año = fechaActual.getFullYear();
    const mes = fechaActual.getMonth();
    
    // Primer día del mes
    const primerDia = new Date(año, mes, 1);
    const ultimoDia = new Date(año, mes + 1, 0);
    
    // Días anteriores para completar la semana
    const diasAnteriores = [];
    for (let i = primerDia.getDay() - 1; i >= 0; i--) {
      const fecha = new Date(año, mes, -i);
      diasAnteriores.push({
        fecha,
        esDelMes: false,
        numero: fecha.getDate()
      });
    }
    
    // Días del mes actual
    const diasDelMes = [];
    for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
      const fecha = new Date(año, mes, dia);
      diasDelMes.push({
        fecha,
        esDelMes: true,
        numero: dia
      });
    }
    
    // Días siguientes para completar la semana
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
  };

  // Obtener eventos de un día específico
  const obtenerEventosDelDia = (fecha) => {
    const fechaStr = fecha.toISOString().split('T')[0];
    return eventos.filter(evento => evento.fecha === fechaStr);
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

  const dias = obtenerDiasDelMes();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calendario de Ocupación</h1>
          <p className="text-gray-600">Vista general de la disponibilidad de tu salón</p>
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
              <span>Confirmado</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Pendiente</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
              <span>Disponible</span>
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
            const tieneEventos = eventosDelDia.length > 0;
            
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
                        coloresEvento[evento.tipo] || 'bg-gray-100 border-gray-300 text-gray-800'
                      } hover:opacity-80 transition-opacity`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="truncate flex-1">{evento.titulo}</span>
                        <div className={`w-2 h-2 rounded-full ml-1 ${estadoColores[evento.estado]}`}></div>
                      </div>
                      <div className="text-xs opacity-75 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {evento.horaInicio}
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
              <p className="text-2xl font-bold text-gray-900">8</p>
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
              <p className="text-2xl font-bold text-gray-900">23</p>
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
              <p className="text-2xl font-bold text-gray-900">1</p>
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
              <p className="text-2xl font-bold text-gray-900">26%</p>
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
                <h2 className="text-xl font-bold text-gray-900">Detalles del Evento</h2>
                <button
                  onClick={() => setMostrarModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <Plus className="w-6 h-6 rotate-45" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-sm text-gray-500">Evento</span>
                  <p className="font-medium text-gray-900">{eventoSeleccionado.titulo}</p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Cliente</span>
                  <p className="font-medium text-gray-900">{eventoSeleccionado.cliente}</p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Fecha</span>
                  <p className="font-medium text-gray-900">
                    {new Date(eventoSeleccionado.fecha).toLocaleDateString('es-AR', {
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
                    {eventoSeleccionado.horaInicio} - {eventoSeleccionado.horaFin}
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
                <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center space-x-2">
                  <Eye className="w-4 h-4" />
                  <span>Ver Reserva</span>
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