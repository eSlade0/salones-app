import React, { useState, useCallback, useMemo, useEffect } from 'react';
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
  CheckCircle,
  Loader,
  FileText
} from 'lucide-react';
import { useUsuarios } from '../../hooks/useUsuarios';
import Toast from '../Toast';

const UsuariosAdmin = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [filterTipo, setFilterTipo] = useState('todos');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const filtros = useMemo(() => ({
    search: searchTerm,
    estado: filterStatus,
    tipo: filterTipo
  }), [searchTerm, filterStatus, filterTipo]);

  const { usuarios, estadisticas, pagination, loading, error, toggleUserStatus, deleteUsuario, goToPage, changeUserRole, exportarReporte } = useUsuarios(filtros);

  // Debug pagination
  useEffect(() => {
    console.log('Pagination data:', pagination);
  }, [pagination]);

  const handleShowToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleToggleStatus = useCallback(async (usuarioId, currentStatus) => {
    try {
      setActionLoading(true);
      const newStatus = currentStatus === 'activo' ? 'suspendido' : 'activo';
      await toggleUserStatus(usuarioId, newStatus);
      handleShowToast(`Usuario ${newStatus} correctamente`, 'success');
      setShowModal(false);
    } catch (err) {
      handleShowToast(err.message || 'Error al actualizar usuario', 'error');
    } finally {
      setActionLoading(false);
    }
  }, [toggleUserStatus]);

  const handleDeleteUser = useCallback(async (usuarioId) => {
    try {
      setActionLoading(true);
      await deleteUsuario(usuarioId);
      handleShowToast('Usuario eliminado correctamente', 'success');
      setShowModal(false);
      setShowDeleteConfirm(false);
      setUserToDelete(null);
    } catch (err) {
      handleShowToast(err.message || 'Error al eliminar usuario', 'error');
    } finally {
      setActionLoading(false);
    }
  }, [deleteUsuario]);

  const handleChangeRole = useCallback(async (usuarioId, isAdmin) => {
    try {
      setActionLoading(true);
      const newRole = isAdmin ? 3 : 1; // demote to cliente (3) or promote to admin (1)
      await changeUserRole(usuarioId, newRole);
      handleShowToast(isAdmin ? 'Usuario despromovido a cliente' : 'Usuario promovido a administrador', 'success');
      setShowModal(false);
    } catch (err) {
      handleShowToast(err.message || 'Error al cambiar rol', 'error');
    } finally {
      setActionLoading(false);
    }
  }, [changeUserRole]);

  const ModalConfirmDelete = () => {
    if (!showDeleteConfirm || !userToDelete) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
        <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
          <div className="p-6">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
              ¿Eliminar Usuario?
            </h3>
            <p className="text-gray-600 text-center mb-6">
              ¿Estás seguro de que deseas eliminar a <span className="font-semibold">{userToDelete.nombre} {userToDelete.apellido || ''}</span>? 
              Esta acción no se puede deshacer y se eliminarán todos sus datos.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setUserToDelete(null);
                }}
                disabled={actionLoading}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDeleteUser(userToDelete.id)}
                disabled={actionLoading}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actionLoading ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Eliminando...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Eliminar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ModalDetallesUsuario = () => {
    if (!selectedUser) return null;

    const initials = selectedUser.nombre
      .split(' ')
      .map((n) => n[0])
      .join('');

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
                <span className="text-3xl font-bold text-white">{initials}</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">
                {selectedUser.nombre} {selectedUser.apellido || ''}
              </h3>
              <div className="flex items-center justify-center space-x-3 mt-2">
                <span
                  className={`px-4 py-1 rounded-full text-sm font-semibold ${
                    selectedUser.tipo === 'administrador'
                      ? 'bg-purple-100 text-purple-800'
                      : selectedUser.tipo === 'propietario'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {selectedUser.tipo === 'administrador' 
                    ? 'Administrador' 
                    : selectedUser.tipo === 'propietario' 
                    ? 'Propietario' 
                    : 'Cliente'}
                </span>
                <span
                  className={`px-4 py-1 rounded-full text-sm font-semibold ${
                    selectedUser.estado === 'activo'
                      ? 'bg-green-100 text-green-800'
                      : selectedUser.estado === 'suspendido'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {selectedUser.estado === 'activo'
                    ? 'Activo'
                    : selectedUser.estado === 'suspendido'
                    ? 'Suspendido'
                    : 'Inactivo'}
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
                  <span className="text-gray-700">{selectedUser.telefono || 'No registrado'}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{selectedUser.direccion || 'No registrado'}</span>
                </div>
              </div>
            </div>

            {/* Estadísticas según tipo */}
            {selectedUser.tipo === 'propietario' ? (
              <>
                <div className="bg-blue-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Estadísticas como Propietario</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <Building2 className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-gray-600">Salones</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">
                        {selectedUser.salones_publicados || 0}
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm text-gray-600">Calificación</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">
                        {selectedUser.calificacion ? parseFloat(selectedUser.calificacion).toFixed(1) : '0'}
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <Users className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-gray-600">Reseñas</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">{selectedUser.total_resenas || 0}</p>
                    </div>
                  </div>
                </div>
                
                {/* Documentación y Facturación */}
                <div className="bg-orange-50 rounded-xl p-4 mt-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Documentación y Facturación</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">CUIT:</span>
                      <span className="font-medium text-gray-900">{selectedUser.cuit || 'No registrado'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Razón Social:</span>
                      <span className="font-medium text-gray-900">{selectedUser.razon_social || 'No registrado'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Dirección Comercial:</span>
                      <span className="font-medium text-gray-900">{selectedUser.direccion_comercial || 'No registrado'}</span>
                    </div>
                    
                    {(selectedUser.foto_dni_frente || selectedUser.foto_dni_dorso) && (
                      <div className="mt-4 pt-3 border-t border-orange-200">
                        <span className="text-sm font-medium text-gray-700 block mb-2">Documento de Identidad (DNI):</span>
                        <div className="flex gap-4">
                          {selectedUser.foto_dni_frente && (
                            <a 
                              href={`${import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:4000'}/${selectedUser.foto_dni_frente.replace(/^[/]/, '')}`} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="bg-white px-3 py-2 rounded-lg border border-orange-200 text-orange-600 hover:bg-orange-100 transition-colors text-sm flex items-center gap-2 font-medium"
                            >
                              <FileText className="w-4 h-4" /> Frente DNI
                            </a>
                          )}
                          {selectedUser.foto_dni_dorso && (
                            <a 
                              href={`${import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:4000'}/${selectedUser.foto_dni_dorso.replace(/^[/]/, '')}`} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="bg-white px-3 py-2 rounded-lg border border-orange-200 text-orange-600 hover:bg-orange-100 transition-colors text-sm flex items-center gap-2 font-medium"
                            >
                              <FileText className="w-4 h-4" /> Dorso DNI
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-emerald-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Estadísticas como Cliente</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm text-gray-600">Reservas</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {selectedUser.reservas_realizadas || 0}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm text-gray-600">Gasto Total</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      ${parseFloat(selectedUser.gasto_total || 0).toLocaleString()}
                    </p>
                  </div>
                </div>
                {selectedUser.ultima_reserva && (
                  <div className="mt-3 text-sm text-gray-600">
                    Última reserva: {new Date(selectedUser.ultima_reserva).toLocaleDateString()}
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
                  <span className="font-medium text-gray-900">
                    {new Date(selectedUser.fecha_registro).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Última actividad:</span>
                  <span className="font-medium text-gray-900">
                    {selectedUser.ultima_actividad
                      ? new Date(selectedUser.ultima_actividad).toLocaleDateString()
                      : 'Nunca'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Acciones */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
            <div className="flex space-x-3">
              {selectedUser.estado === 'activo' ? (
                <button
                  onClick={() => handleToggleStatus(selectedUser.id, selectedUser.estado)}
                  disabled={actionLoading}
                  className="flex-1 bg-orange-600 text-white px-4 py-3 rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? (
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4 mr-2" />
                  )}
                  {actionLoading ? 'Suspendiendo...' : 'Suspender Usuario'}
                </button>
              ) : (
                <button
                  onClick={() => handleToggleStatus(selectedUser.id, selectedUser.estado)}
                  disabled={actionLoading}
                  className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? (
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Unlock className="w-4 h-4 mr-2" />
                  )}
                  {actionLoading ? 'Activando...' : 'Activar Usuario'}
                </button>
              )}
              {selectedUser.estado !== 'inactivo' && (
                <button
                  onClick={() => {
                    setUserToDelete(selectedUser);
                    setShowDeleteConfirm(true);
                  }}
                  disabled={actionLoading}
                  className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Eliminar Usuario
                </button>
              )}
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

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          {error}
        </div>
      )}

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900">{estadisticas.total || 0}</p>
            </div>
            <Users className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Activos</p>
              <p className="text-2xl font-bold text-green-600">{estadisticas.activos || 0}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Suspendidos</p>
              <p className="text-2xl font-bold text-red-600">{estadisticas.suspendidos || 0}</p>
            </div>
            <Lock className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Clientes</p>
              <p className="text-2xl font-bold text-purple-600">{estadisticas.clientes || 0}</p>
            </div>
            <Users className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Propietarios</p>
              <p className="text-2xl font-bold text-blue-600">{estadisticas.propietarios || 0}</p>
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
            <option value="administrador">Administradores</option>
            <option value="propietario">Propietarios</option>
            <option value="cliente">Clientes</option>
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
          <button 
            onClick={async () => {
              try {
                setActionLoading(true);
                await exportarReporte();
                handleShowToast('Reporte generado correctamente', 'success');
              } catch (err) {
                handleShowToast('Error al exportar el reporte', 'error');
              } finally {
                setActionLoading(false);
              }
            }}
            disabled={actionLoading}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center whitespace-nowrap disabled:opacity-50"
          >
            {actionLoading ? (
              <Loader className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            Exportar
          </button>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader className="w-8 h-8 text-purple-600 animate-spin" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usuario
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actividad
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estadísticas
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {usuarios.map((usuario) => {
                    const initials = usuario.nombre
                      .split(' ')
                      .map((n) => n[0])
                      .join('');

                    return (
                      <tr key={usuario.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                              {initials}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {usuario.nombre} {usuario.apellido || ''}
                              </div>
                              <div className="text-sm text-gray-500">{usuario.email}</div>
                              <div className="text-xs text-gray-400">{usuario.telefono || 'N/A'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              usuario.tipo === 'administrador'
                                ? 'bg-purple-100 text-purple-800'
                                : usuario.tipo === 'propietario'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {usuario.tipo === 'administrador' 
                              ? 'Administrador' 
                              : usuario.tipo === 'propietario' 
                              ? 'Propietario' 
                              : 'Cliente'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              usuario.estado === 'activo'
                                ? 'bg-green-100 text-green-800'
                                : usuario.estado === 'suspendido'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {usuario.estado === 'activo'
                              ? 'Activo'
                              : usuario.estado === 'suspendido'
                              ? 'Suspendido'
                              : 'Inactivo'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div>
                            <div className="text-gray-900 font-medium">
                              {usuario.ultima_actividad
                                ? new Date(usuario.ultima_actividad).toLocaleDateString()
                                : 'Nunca'}
                            </div>
                            <div className="text-xs text-gray-500">
                              Registro: {new Date(usuario.fecha_registro).toLocaleDateString()}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {usuario.tipo === 'propietario' ? (
                            <div className="space-y-1">
                              <div className="flex items-center">
                                <Building2 className="w-4 h-4 mr-1 text-gray-400" />
                                <span>{usuario.salones_publicados || 0} salones</span>
                              </div>
                              <div className="flex items-center">
                                <Star className="w-4 h-4 mr-1 text-yellow-400 fill-current" />
                                <span>
                                  {usuario.calificacion ? parseFloat(usuario.calificacion).toFixed(1) : '0'}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                                <span>{usuario.reservas_realizadas || 0} reservas</span>
                              </div>
                              <div className="flex items-center">
                                <DollarSign className="w-4 h-4 mr-1 text-gray-400" />
                                <span>
                                  ${parseFloat(usuario.gasto_total || 0).toLocaleString()}
                                </span>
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
                            <button
                              onClick={() => handleChangeRole(usuario.id, usuario.rol_id === 1)}
                              disabled={actionLoading}
                              className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                              title={usuario.rol_id === 1 ? 'Quitar rol de administrador' : 'Promover a administrador'}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            {usuario.estado === 'activo' ? (
                              <button
                                onClick={() => handleToggleStatus(usuario.id, usuario.estado)}
                                disabled={actionLoading}
                                className="text-orange-600 hover:text-orange-900 p-2 hover:bg-orange-50 rounded-lg transition-colors disabled:opacity-50"
                                title="Suspender"
                              >
                                <Lock className="w-4 h-4" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleStatus(usuario.id, usuario.estado)}
                                disabled={actionLoading}
                                className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                                title="Activar"
                              >
                                <Unlock className="w-4 h-4" />
                              </button>
                            )}
                            {usuario.estado !== 'inactivo' && (
                              <button
                                onClick={() => {
                                  setUserToDelete(usuario);
                                  setShowDeleteConfirm(true);
                                }}
                                disabled={actionLoading}
                                className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                title="Eliminar"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Paginación */}
              {usuarios.length > 0 && pagination && pagination.pages > 1 && (
                <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
                  <div className="text-sm text-gray-600">
                    Página <span className="font-semibold">{pagination.page}</span> de <span className="font-semibold">{pagination.pages}</span>
                    {' • '} <span className="font-semibold">{pagination.total}</span> usuarios totales
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => goToPage(pagination.page - 1)}
                      disabled={pagination.page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      ← Anterior
                    </button>
                    <button
                      onClick={() => goToPage(pagination.page + 1)}
                      disabled={pagination.page >= pagination.pages}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Siguiente →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {usuarios.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No se encontraron usuarios</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal de detalles */}
      {showModal && <ModalDetallesUsuario />}

      {/* Modal de confirmación de eliminación */}
      {showDeleteConfirm && <ModalConfirmDelete />}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          duration={3000}
        />
      )}
    </div>
  );
};

export default UsuariosAdmin;