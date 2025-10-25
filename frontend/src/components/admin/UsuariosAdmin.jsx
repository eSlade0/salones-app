import React, { useState, useMemo } from 'react';
import { 
  Search,
  Download,
  Eye,
  Lock,
  Unlock,
  Trash2,
  Users,
  Calendar,
  DollarSign,
  Star,
  Building2,
  X,
  Mail,
  Phone,
  MapPin,
  AlertCircle,
  CheckCircle,
  Filter
} from 'lucide-react';

const UsuariosAdmin = ({ user }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [filterTipo, setFilterTipo] = useState('todos');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Datos simulados de usuarios
  const usuarios = [
    {
      id: 1,
      nombre: "María González",
      email: "maria@email.com",
      telefono: "+54 383 456-1234",
      direccion: "Av. Belgrano 1234, Catamarca",
      tipo: "cliente",
      estado: "activo",
      fechaRegistro: "2024-11-15",
      reservasRealizadas: 8,
      gastTotal: 12500,
      ultimaActividad: "Hace 2 horas",
      ultimaReserva: "2024-12-10"
    },
    {
      id: 2,
      nombre: "Carlos Ruiz",
      email: "carlos@email.com",
      telefono: "+54 383 456-5678",
      direccion: "Centro, Catamarca",
      tipo: "propietario",
      estado: "activo",
      fechaRegistro: "2024-09-20",
      salonesPublicados: 3,
      ingresosTotales: 45800,
      calificacion: 4.8,
      totalResenas: 45,
      ultimaActividad: "Hace 1 día"
    },
    {
      id: 3,
      nombre: "Ana Martín",
      email: "ana@email.com",
      telefono: "+54 383 456-9012",
      direccion: "Barrio Norte, Catamarca",
      tipo: "cliente",
      estado: "suspendido",
      fechaRegistro: "2024-12-01",
      reservasRealizadas: 2,
      gastTotal: 3200,
      motivoSuspension: "Cancelaciones frecuentes sin previo aviso",
      fechaSuspension: "2024-12-13",
      ultimaActividad: "Hace 1 semana"
    },
    {
      id: 4,
      nombre: "Pedro López",
      email: "pedro@email.com",
      telefono: "+54 383 456-3456",
      direccion: "Zona Sur, Catamarca",
      tipo: "cliente",
      estado: "activo",
      fechaRegistro: "2024-10-05",
      reservasRealizadas: 5,
      gastTotal: 8900,
      ultimaActividad: "Hace 3 días",
      ultimaReserva: "2024-12-08"
    },
    {
      id: 5,
      nombre: "Laura Díaz",
      email: "laura@email.com",
      telefono: "+54 383 456-7890",
      direccion: "Centro, Catamarca",
      tipo: "propietario",
      estado: "activo",
      fechaRegistro: "2024-08-15",
      salonesPublicados: 2,
      ingresosTotales: 28400,
      calificacion: 4.5,
      totalResenas: 28,
      ultimaActividad: "Hace 5 horas"
    }
  ];

  // Filtrado de usuarios
  const usuariosFiltrados = useMemo(() => {
    return usuarios.filter(usuario => {
      const matchSearch = usuario.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         usuario.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         usuario.telefono.includes(searchTerm);
      const matchFilter = filterStatus === 'todos' || usuario.estado === filterStatus;
      const matchTipo = filterTipo === 'todos' || usuario.tipo === filterTipo;
      return matchSearch && matchFilter && matchTipo;
    });
  }, [searchTerm, filterStatus, filterTipo]);

  // Estadísticas de usuarios
  const stats = useMemo(() => ({
    total: usuarios.length,
    activos: usuarios.filter(u => u.estado === 'activo').length,
    suspendidos: usuarios.filter(u => u.estado === 'suspendido').length,
    clientes: usuarios.filter(u => u.tipo === 'cliente').length,
    propietarios: usuarios.filter(u => u.tipo === 'propietario').length,
  }), [usuarios]);

  // Modal de detalles
  const ModalDetallesUsuario = () => {
    if (!selectedUser) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Detalles del Usuario</h2>
              <button 
                onClick={() => {
                  setShowModal(false);
                  setSelectedUser(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Avatar y estado */}
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-r from-purple-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-white">
                  {selectedUser.nombre.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{selectedUser.nombre}</h3>
              <div className="flex items-center justify-center space-x-3 mt-2">
                <span className={`px-4 py-1 rounded-full text-sm font-semibold ${
                  selectedUser.tipo === 'propietario' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {selectedUser.tipo === 'propietario' ? 'Propietario' : 'Cliente'}
                </span>
                <span className={`px-4 py-1 rounded-full text-sm font-semibold ${
                  selectedUser.estado === 'activo' ? 'bg-green-100 text-green-800' :
                  selectedUser.estado === 'suspendido' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {selectedUser.estado === 'activo' ? 'Activo' : 
                   selectedUser.estado === 'suspendido' ? 'Suspendido' : 'Inactivo'}
                </span>
              </div>
            </div>

            {/* Información de contacto */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Información de Contacto</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{selectedUser.email}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{selectedUser.telefono}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{selectedUser.direccion}</span>
                </div>
              </div>
            </div>

            {/* Estadísticas según tipo */}
            {selectedUser.tipo === 'propietario' ? (
              <div className="bg-blue-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Estadísticas como Propietario</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <Building2 className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-gray-600">Salones</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{selectedUser.salonesPublicados}</p>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <DollarSign className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-gray-600">Ingresos Totales</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">${selectedUser.ingresosTotales.toLocaleString()}</p>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm text-gray-600">Calificación</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{selectedUser.calificacion}</p>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <Users className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-gray-600">Reseñas</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{selectedUser.totalResenas}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Estadísticas como Cliente</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm text-gray-600">Reservas</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{selectedUser.reservasRealizadas}</p>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm text-gray-600">Gasto Total</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">${selectedUser.gastTotal.toLocaleString()}</p>
                  </div>
                </div>
                {selectedUser.ultimaReserva && (
                  <div className="mt-3 text-sm text-gray-600">
                    Última reserva: {new Date(selectedUser.ultimaReserva).toLocaleDateString()}
                  </div>
                )}
              </div>
            )}

            {/* Información de cuenta */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Información de Cuenta</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Fecha de registro:</span>
                  <span className="font-medium text-gray-900">{new Date(selectedUser.fechaRegistro).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Última actividad:</span>
                  <span className="font-medium text-gray-900">{selectedUser.ultimaActividad}</span>
                </div>
              </div>
            </div>

            {/* Motivo de suspensión */}
            {selectedUser.estado === 'suspendido' && selectedUser.motivoSuspension && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-red-900 mb-1">Usuario Suspendido</h4>
                    <p className="text-sm text-red-800">{selectedUser.motivoSuspension}</p>
                    {selectedUser.fechaSuspension && (
                      <p className="text-xs text-red-700 mt-2">
                        Fecha de suspensión: {new Date(selectedUser.fechaSuspension).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Acciones */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
            <div className="flex space-x-3">
              {selectedUser.estado === 'activo' ? (
                <button className="flex-1 bg-orange-600 text-white px-4 py-3 rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center">
                  <Lock className="w-4 h-4 mr-2" />
                  Suspender Usuario
                </button>
              ) : (
                <button className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center">
                  <Unlock className="w-4 h-4 mr-2" />
                  Activar Usuario
                </button>
              )}
              <button className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center">
                <Trash2 className="w-4 h-4 mr-2" />
                Eliminar Usuario
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Usuarios</h1>
          <p className="text-gray-600">Administra todos los usuarios de la plataforma</p>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <Users className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Activos</p>
              <p className="text-2xl font-bold text-green-600">{stats.activos}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Suspendidos</p>
              <p className="text-2xl font-bold text-red-600">{stats.suspendidos}</p>
            </div>
            <Lock className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Clientes</p>
              <p className="text-2xl font-bold text-purple-600">{stats.clientes}</p>
            </div>
            <Users className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Propietarios</p>
              <p className="text-2xl font-bold text-blue-600">{stats.propietarios}</p>
            </div>
            <Building2 className="w-8 h-8 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nombre, email o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="todos">Todos los tipos</option>
            <option value="cliente">Clientes</option>
            <option value="propietario">Propietarios</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="todos">Todos los estados</option>
            <option value="activo">Activos</option>
            <option value="suspendido">Suspendidos</option>
            <option value="inactivo">Inactivos</option>
          </select>
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center whitespace-nowrap">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </button>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actividad</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estadísticas</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {usuariosFiltrados.map((usuario) => (
                <tr key={usuario.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {usuario.nombre.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{usuario.nombre}</div>
                        <div className="text-sm text-gray-500">{usuario.email}</div>
                        <div className="text-xs text-gray-400">{usuario.telefono}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      usuario.tipo === 'propietario' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {usuario.tipo === 'propietario' ? 'Propietario' : 'Cliente'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      usuario.estado === 'activo' ? 'bg-green-100 text-green-800' :
                      usuario.estado === 'suspendido' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {usuario.estado === 'activo' ? 'Activo' : 
                       usuario.estado === 'suspendido' ? 'Suspendido' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>
                      <div className="text-gray-900 font-medium">{usuario.ultimaActividad}</div>
                      <div className="text-xs text-gray-500">Registro: {new Date(usuario.fechaRegistro).toLocaleDateString()}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {usuario.tipo === 'propietario' ? (
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <Building2 className="w-4 h-4 mr-1 text-gray-400" />
                          <span>{usuario.salonesPublicados} salones</span>
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="w-4 h-4 mr-1 text-gray-400" />
                          <span>${usuario.ingresosTotales.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center">
                          <Star className="w-4 h-4 mr-1 text-yellow-400 fill-current" />
                          <span>{usuario.calificacion}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                          <span>{usuario.reservasRealizadas} reservas</span>
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="w-4 h-4 mr-1 text-gray-400" />
                          <span>${usuario.gastTotal.toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => {
                          setSelectedUser(usuario);
                          setShowModal(true);
                        }}
                        className="text-purple-600 hover:text-purple-900 p-2 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {usuario.estado === 'activo' ? (
                        <button className="text-orange-600 hover:text-orange-900 p-2 hover:bg-orange-50 rounded-lg transition-colors" title="Suspender">
                          <Lock className="w-4 h-4" />
                        </button>
                      ) : (
                        <button className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded-lg transition-colors" title="Activar">
                          <Unlock className="w-4 h-4" />
                        </button>
                      )}
                      <button className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {usuariosFiltrados.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No se encontraron usuarios</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && <ModalDetallesUsuario />}
    </div>
  );
};

export default UsuariosAdmin;