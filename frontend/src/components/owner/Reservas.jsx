import React, { useState } from 'react';
import { 
  ClipboardList, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  User, 
  Calendar, 
  Clock,
  MapPin,
  Phone,
  Mail,
  DollarSign,
  Users,
  X,
  Check,
  AlertTriangle,
  FileText
} from 'lucide-react';

const Reservas = ({ user }) => {
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(null); // 'ver', 'editar', 'eliminar'
  const [reservaSeleccionada, setReservaSeleccionada] = useState(null);
  const [reservas, setReservas] = useState([
    {
      id: 1,
      cliente: {
        nombre: "María González",
        email: "maria@email.com",
        telefono: "+54 383 456-1234",
        documento: "12.345.678"
      },
      fecha: "14 de diciembre de 2024",
      fechaCorta: "14 Dic",
      hora: "19:00 - 23:00",
      evento: "Cumpleaños",
      invitados: 80,
      estado: "confirmada",
      monto: 2500,
      saldo: 1500,
      notas: "Cumpleaños de 15 años. Decoración en rosa y dorado.",
      fechaReserva: "10 de noviembre de 2024",
      seña: 1000
    },
    {
      id: 2,
      cliente: {
        nombre: "Carlos Ruiz",
        email: "carlos@empresa.com",
        telefono: "+54 383 456-5678",
        documento: "23.456.789"
      },
      fecha: "19 de diciembre de 2024",
      fechaCorta: "19 Dic",
      hora: "14:00 - 18:00",
      evento: "Reunión Empresarial",
      invitados: 50,
      estado: "pendiente",
      monto: 2000,
      saldo: 2000,
      notas: "Reunión anual de la empresa. Necesitan proyector y micrófono.",
      fechaReserva: "15 de noviembre de 2024",
      seña: 0
    },
    {
      id: 3,
      cliente: {
        nombre: "Ana Martín",
        email: "ana@email.com",
        telefono: "+54 383 456-9012",
        documento: "34.567.890"
      },
      fecha: "21 de diciembre de 2024",
      fechaCorta: "21 Dic",
      hora: "16:00 - 02:00",
      evento: "Boda",
      invitados: 120,
      estado: "confirmada",
      monto: 3200,
      saldo: 1600,
      notas: "Boda civil. Ceremonia incluida. Menú vegetariano disponible.",
      fechaReserva: "5 de octubre de 2024",
      seña: 1600
    },
    {
      id: 4,
      cliente: {
        nombre: "Pedro López",
        email: "pedro@email.com",
        telefono: "+54 383 456-3456",
        documento: "45.678.901"
      },
      fecha: "14 de noviembre de 2024",
      fechaCorta: "14 Nov",
      hora: "20:00 - 01:00",
      evento: "Graduación",
      invitados: 60,
      estado: "completada",
      monto: 1800,
      saldo: 0,
      notas: "Graduación universitaria. Evento muy exitoso.",
      fechaReserva: "20 de octubre de 2024",
      seña: 900
    }
  ]);

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'confirmada':
        return 'bg-green-100 text-green-800';
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'completada':
        return 'bg-blue-100 text-blue-800';
      case 'cancelada':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getEstadoTexto = (estado) => {
    switch (estado) {
      case 'confirmada':
        return 'Confirmada';
      case 'pendiente':
        return 'Pendiente';
      case 'completada':
        return 'Completada';
      case 'cancelada':
        return 'Cancelada';
      default:
        return estado;
    }
  };

  const reservasFiltradas = reservas.filter(reserva => {
    const matchEstado = filtroEstado === 'todas' || reserva.estado === filtroEstado;
    const matchBusqueda = reserva.cliente.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                         reserva.evento.toLowerCase().includes(busqueda.toLowerCase());
    return matchEstado && matchBusqueda;
  });

  const abrirModal = (tipo, reserva) => {
    setReservaSeleccionada(reserva);
    setModalAbierto(tipo);
  };

  const cerrarModal = () => {
    setModalAbierto(null);
    setReservaSeleccionada(null);
  };

  const eliminarReserva = () => {
    setReservas(reservas.filter(r => r.id !== reservaSeleccionada.id));
    cerrarModal();
  };

  const cambiarEstado = (nuevoEstado) => {
    setReservas(reservas.map(r => 
      r.id === reservaSeleccionada.id 
        ? { ...r, estado: nuevoEstado }
        : r
    ));
    cerrarModal();
  };

  // Modal para ver detalles de la reserva
  const ModalVerDetalles = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header del modal */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Detalles de la Reserva</h2>
            <p className="text-gray-600">Reserva #{reservaSeleccionada?.id}</p>
          </div>
          <button onClick={cerrarModal} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido del modal */}
        <div className="p-6 space-y-6">
          {/* Información del cliente */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Información del Cliente
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Nombre completo</label>
                <p className="font-medium">{reservaSeleccionada?.cliente.nombre}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Documento</label>
                <p className="font-medium">{reservaSeleccionada?.cliente.documento}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Email</label>
                <p className="font-medium">{reservaSeleccionada?.cliente.email}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Teléfono</label>
                <p className="font-medium">{reservaSeleccionada?.cliente.telefono}</p>
              </div>
            </div>
          </div>

          {/* Información del evento */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Información del Evento
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Tipo de evento</label>
                <p className="font-medium">{reservaSeleccionada?.evento}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Fecha</label>
                <p className="font-medium">{reservaSeleccionada?.fecha}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Horario</label>
                <p className="font-medium">{reservaSeleccionada?.hora}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Invitados</label>
                <p className="font-medium">{reservaSeleccionada?.invitados} personas</p>
              </div>
            </div>
          </div>

          {/* Información financiera */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Información Financiera
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-gray-500">Monto total</label>
                <p className="font-bold text-xl">${reservaSeleccionada?.monto.toLocaleString()}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Seña pagada</label>
                <p className="font-medium text-green-600">${reservaSeleccionada?.seña.toLocaleString()}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Saldo pendiente</label>
                <p className="font-medium text-orange-600">${reservaSeleccionada?.saldo.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Notas adicionales */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Notas adicionales
            </h3>
            <p className="text-gray-700">{reservaSeleccionada?.notas}</p>
          </div>

          {/* Estado actual */}
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm text-gray-500">Estado actual</label>
              <p>
                <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getEstadoColor(reservaSeleccionada?.estado)}`}>
                  {getEstadoTexto(reservaSeleccionada?.estado)}
                </span>
              </p>
            </div>
            <div className="text-right">
              <label className="text-sm text-gray-500">Fecha de reserva</label>
              <p className="font-medium">{reservaSeleccionada?.fechaReserva}</p>
            </div>
          </div>
        </div>

        {/* Footer del modal */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={() => abrirModal('editar', reservaSeleccionada)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Edit className="w-4 h-4" />
            <span>Editar</span>
          </button>
          <button
            onClick={cerrarModal}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );

  // Modal para editar reserva
  const ModalEditar = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-lg w-full">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Cambiar Estado</h2>
          <button onClick={cerrarModal} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-gray-600 mb-4">
            Cambiar estado de la reserva de <strong>{reservaSeleccionada?.cliente.nombre}</strong>
          </p>
          
          <div className="space-y-3">
            {['pendiente', 'confirmada', 'completada', 'cancelada'].map((estado) => (
              <button
                key={estado}
                onClick={() => cambiarEstado(estado)}
                className={`w-full text-left p-3 rounded-lg border hover:bg-gray-50 ${
                  reservaSeleccionada?.estado === estado ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200'
                }`}
              >
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full mr-3 ${getEstadoColor(estado)}`}>
                  {getEstadoTexto(estado)}
                </span>
                {estado === 'pendiente' && 'Reserva pendiente de confirmación'}
                {estado === 'confirmada' && 'Reserva confirmada y pagada'}
                {estado === 'completada' && 'Evento realizado exitosamente'}
                {estado === 'cancelada' && 'Reserva cancelada'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={cerrarModal}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );

  // Modal para confirmar eliminación
  const ModalEliminar = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Eliminar Reserva</h2>
              <p className="text-gray-600">Esta acción no se puede deshacer</p>
            </div>
          </div>

          <p className="text-gray-700 mb-6">
            ¿Estás seguro de que deseas eliminar la reserva de <strong>{reservaSeleccionada?.cliente.nombre}</strong> 
            del <strong>{reservaSeleccionada?.fecha}</strong>?
          </p>

          <div className="flex justify-end space-x-3">
            <button
              onClick={cerrarModal}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              onClick={eliminarReserva}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Título y estadísticas rápidas */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reservas</h1>
        <p className="text-gray-600 mb-6">Administra todas las reservas de tu salón</p>
        
        {/* Estadísticas rápidas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{reservas.length}</div>
            <div className="text-sm text-gray-500">Total reservas</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="text-2xl font-bold text-emerald-600">
              {reservas.filter(r => r.estado === 'confirmada').length}
            </div>
            <div className="text-sm text-gray-500">Confirmadas</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="text-2xl font-bold text-yellow-600">
              {reservas.filter(r => r.estado === 'pendiente').length}
            </div>
            <div className="text-sm text-gray-500">Pendientes</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="text-2xl font-bold text-blue-600">
              {reservas.filter(r => r.estado === 'completada').length}
            </div>
            <div className="text-sm text-gray-500">Completadas</div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por cliente o evento..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>
          
          <div className="min-w-[150px]">
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="todas">Todas</option>
              <option value="pendiente">Pendientes</option>
              <option value="confirmada">Confirmadas</option>
              <option value="completada">Completadas</option>
              <option value="cancelada">Canceladas</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lista de reservas */}
      <div className="space-y-4">
        {reservasFiltradas.map((reserva) => (
          <div key={reserva.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              
              {/* Información del cliente */}
              <div className="lg:col-span-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{reserva.cliente.nombre}</h3>
                    <p className="text-sm text-gray-500">{reserva.cliente.email}</p>
                  </div>
                </div>
              </div>

              {/* Fecha y hora */}
              <div className="lg:col-span-2">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <div>
                    <p className="font-medium text-gray-900">{reserva.fechaCorta}</p>
                    <p className="text-sm text-gray-500">{reserva.hora}</p>
                  </div>
                </div>
              </div>

              {/* Evento e invitados */}
              <div className="lg:col-span-2">
                <div>
                  <p className="font-medium text-gray-900">{reserva.evento}</p>
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <Users className="w-3 h-3" />
                    <span>{reserva.invitados} invitados</span>
                  </div>
                </div>
              </div>

              {/* Monto */}
              <div className="lg:col-span-2">
                <div>
                  <p className="font-bold text-gray-900">${reserva.monto.toLocaleString()}</p>
                  {reserva.saldo > 0 && (
                    <p className="text-sm text-orange-600">Saldo: ${reserva.saldo.toLocaleString()}</p>
                  )}
                </div>
              </div>

              {/* Estado */}
              <div className="lg:col-span-2">
                <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getEstadoColor(reserva.estado)}`}>
                  {getEstadoTexto(reserva.estado)}
                </span>
              </div>

              {/* Acciones */}
              <div className="lg:col-span-1">
                <div className="flex space-x-2 justify-end">
                  <button 
                    onClick={() => abrirModal('ver', reserva)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Ver detalles"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => abrirModal('editar', reserva)}
                    className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                    title="Editar estado"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => abrirModal('eliminar', reserva)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Eliminar reserva"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Información adicional expandible en móvil */}
            <div className="lg:hidden mt-4 pt-4 border-t border-gray-100">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Fecha:</span>
                  <p className="font-medium">{reserva.fecha}</p>
                </div>
                <div>
                  <span className="text-gray-500">Teléfono:</span>
                  <p className="font-medium">{reserva.cliente.telefono}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mostrar mensaje si no hay reservas */}
      {reservasFiltradas.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No se encontraron reservas</h3>
          <p className="text-gray-600">
            {busqueda || filtroEstado !== 'todas' 
              ? 'Intenta con diferentes filtros de búsqueda' 
              : 'No tienes reservas registradas aún'}
          </p>
        </div>
      )}

      {/* Paginación */}
      <div className="flex justify-between items-center bg-white rounded-xl border border-gray-100 p-4">
        <div className="text-sm text-gray-600">
          Mostrando {reservasFiltradas.length} de {reservas.length} reservas
        </div>
        <div className="flex space-x-2">
          <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            Anterior
          </button>
          <button className="px-3 py-2 bg-emerald-600 text-white rounded-lg">
            1
          </button>
          <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            Siguiente
          </button>
        </div>
      </div>

      {/* Modales */}
      {modalAbierto === 'ver' && <ModalVerDetalles />}
      {modalAbierto === 'editar' && <ModalEditar />}
      {modalAbierto === 'eliminar' && <ModalEliminar />}
    </div>
  );
};

export default Reservas;