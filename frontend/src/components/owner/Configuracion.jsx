// src/components/owner/Configuracion.jsx
import React, { useState, useEffect } from 'react';
import {
  User,
  Shield,
  Bell,
  Save,
  Loader2,
  CheckCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { usuariosApi } from '../../api/usuariosApi';
import { cambiarPassword } from '../../api/authApi';

const Configuracion = ({ user }) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('perfil');
  const [loading, setLoading] = useState(false);

  // Estados Perfil
  const [perfilData, setPerfilData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    cuit: '',
    direccion_comercial: ''
  });

  // Estados Seguridad
  const [passwordData, setPasswordData] = useState({
    actual: '',
    nueva: '',
    confirmacion: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    actual: false,
    nueva: false,
    confirmacion: false
  });

  // Estados Notificaciones
  const [notifData, setNotifData] = useState({
    notif_reservas: true,
    notif_mensajes: true,
    notif_cambios: true
  });

  // Cargar datos iniciales
  useEffect(() => {
    if (user) {
      setPerfilData({
        nombre: user.nombre || '',
        apellido: user.apellido || '',
        email: user.email || '',
        telefono: user.telefono || '',
        cuit: user.propietario?.cuit || '',
        direccion_comercial: user.propietario?.direccion_comercial || ''
      });

      if (user.propietario) {
        setNotifData({
          notif_reservas: user.propietario.notif_reservas ?? true,
          notif_mensajes: user.propietario.notif_mensajes ?? true,
          notif_cambios: user.propietario.notif_cambios ?? true
        });
      }
    }
  }, [user]);

  // Manejadores Perfil
  const handlePerfilSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await usuariosApi.actualizarPerfil(perfilData);
      showToast('Perfil actualizado correctamente', 'success');
    } catch (error) {
      console.error(error);
      showToast(error.message || 'Error al actualizar perfil', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Manejadores Seguridad
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (passwordData.nueva !== passwordData.confirmacion) {
      showToast('Las contraseñas nuevas no coinciden', 'error');
      return;
    }

    if (passwordData.nueva.length < 6) {
      showToast('La nueva contraseña debe tener al menos 6 caracteres', 'error');
      return;
    }

    setLoading(true);
    try {
      await cambiarPassword(passwordData.actual, passwordData.nueva);
      showToast('Contraseña actualizada correctamente', 'success');
      setPasswordData({ actual: '', nueva: '', confirmacion: '' });
    } catch (error) {
      console.error(error);
      showToast(error.message || 'Error al cambiar contraseña', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Manejadores Notificaciones
  const handleNotifChange = async (key) => {
    const newState = { ...notifData, [key]: !notifData[key] };
    setNotifData(newState);

    try {
      await usuariosApi.actualizarNotificaciones({
        ...newState,
      });
    } catch (error) {
      console.error(error);
      setNotifData(notifData);
      showToast('Error al guardar preferencia', 'error');
    }
  };

  const tabs = [
    { id: 'perfil', label: 'Datos Personales', icon: User },
    { id: 'seguridad', label: 'Seguridad', icon: Shield },
    { id: 'notificaciones', label: 'Notificaciones', icon: Bell },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-10">

      {/* Header y Tabs (Diseño simplificado) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sticky top-0 z-10">
        <div className="flex space-x-2 overflow-x-auto pb-2 md:pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === tab.id
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenido Principal */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">

        {/* SECCIÓN PERFIL */}
        {activeTab === 'perfil' && (
          <form onSubmit={handlePerfilSubmit} className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-4">Datos Personales</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input
                  type="text"
                  value={perfilData.nombre}
                  onChange={(e) => setPerfilData({ ...perfilData, nombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                <input
                  type="text"
                  value={perfilData.apellido}
                  onChange={(e) => setPerfilData({ ...perfilData, apellido: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={perfilData.email}
                  onChange={(e) => setPerfilData({ ...perfilData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                <input
                  type="tel"
                  value={perfilData.telefono}
                  onChange={(e) => setPerfilData({ ...perfilData, telefono: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CUIT</label>
                <input
                  type="text"
                  value={perfilData.cuit}
                  onChange={(e) => setPerfilData({ ...perfilData, cuit: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección Comercial</label>
                <input
                  type="text"
                  value={perfilData.direccion_comercial}
                  onChange={(e) => setPerfilData({ ...perfilData, direccion_comercial: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button
                type="submit"
                disabled={loading}
                className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center font-medium shadow-sm"
              >
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Guardar Cambios
              </button>
            </div>
          </form>
        )}

        {/* SECCIÓN SEGURIDAD */}
        {activeTab === 'seguridad' && (
          <form onSubmit={handlePasswordSubmit} className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-4">Seguridad</h2>

            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña Actual</label>
                <div className="relative">
                  <input
                    type={showPasswords.actual ? "text" : "password"}
                    value={passwordData.actual}
                    onChange={(e) => setPasswordData({ ...passwordData, actual: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords({ ...showPasswords, actual: !showPasswords.actual })}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.actual ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nueva Contraseña</label>
                <div className="relative">
                  <input
                    type={showPasswords.nueva ? "text" : "password"}
                    value={passwordData.nueva}
                    onChange={(e) => setPasswordData({ ...passwordData, nueva: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none pr-10"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords({ ...showPasswords, nueva: !showPasswords.nueva })}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.nueva ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar Nueva Contraseña</label>
                <div className="relative">
                  <input
                    type={showPasswords.confirmacion ? "text" : "password"}
                    value={passwordData.confirmacion}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmacion: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none pr-10"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords({ ...showPasswords, confirmacion: !showPasswords.confirmacion })}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.confirmacion ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-start pt-4 border-t border-gray-100">
              <button
                type="submit"
                disabled={loading}
                className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center font-medium shadow-sm"
              >
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Actualizar Contraseña
              </button>
            </div>
          </form>
        )}

        {/* SECCIÓN NOTIFICACIONES */}
        {activeTab === 'notificaciones' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-4">Preferencias de Email</h2>

            <div className="space-y-4">
              {[
                {
                  id: 'notif_reservas',
                  label: 'Nuevas Reservas',
                  desc: 'Recibir un email cuando un cliente realice una nueva reserva.'
                },
                {
                  id: 'notif_mensajes',
                  label: 'Mensajes de Clientes',
                  desc: 'Recibir un email cuando te envíen un mensaje nuevo.'
                },
                {
                  id: 'notif_cambios',
                  label: 'Cambios en Reservas',
                  desc: 'Recibir notificaciones sobre cancelaciones o modificaciones.'
                }
              ].map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-emerald-300 transition-colors">
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.label}</h3>
                    <p className="text-sm text-gray-600 mt-1">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifData[item.id]}
                      onChange={() => handleNotifChange(item.id)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Configuracion;