import React, { useState, useMemo } from 'react';
import {
  Search, Building2, Eye, XCircle, Trash2, Edit,
  Users, MapPin, DollarSign, Calendar, Loader,
  Mail, Phone, Info, Clock, CheckCircle, ExternalLink,
  ChevronRight, Map as MapIcon, Download, Star, Image as ImageIcon
} from 'lucide-react';
import { useSalonesAdmin } from '../../hooks/useSalonesAdmin';
import { salonesApi } from '../../api/salonesApi';
import { turnosApi } from '../../api/turnosApi';
import Toast from '../Toast';

const SalonesAdmin = () => {
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroPropietario, setFiltroPropietario] = useState("Todos");
  const [filtroCapacidad, setFiltroCapacidad] = useState("Todos");
  const [modal, setModal] = useState(null);

  // Crear objeto de filtros memoizado
  const filtros = useMemo(() => ({
    busqueda,
    estado: filtroEstado,
    propietario: filtroPropietario,
    capacidad: filtroCapacidad
  }), [busqueda, filtroEstado, filtroPropietario, filtroCapacidad]);

  // Usar el hook con los filtros
  const { salones, propietariosUnicos, loading, error, toggleSalonStatus, deleteSalon, exportarReporte } = useSalonesAdmin(filtros);

  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleShowToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleVerDetalles = async (salonBase) => {
    setActionLoading(true);
    try {
      // Intentar cargar detalles completos y turnos para mostrar más info
      const fullSalon = await salonesApi.getSalonById(salonBase.id);
      let turnos = [];
      try {
        const turnosRes = await turnosApi.getTurnosBySalon(salonBase.id);
        turnos = turnosRes.data || turnosRes || [];
      } catch(e) { console.warn("No se pudieron cargar los turnos del salón"); }
      
      setModal({
        tipo: 'ver',
        salon: { ...salonBase, ...fullSalon, turnos: Array.isArray(turnos) ? turnos : [] }
      });
    } catch (err) {
      handleShowToast('Error al cargar detalles extra, abriendo info básica', 'error');
      // Fallback
      setModal({ tipo: 'ver', salon: salonBase });
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmarAccion = async () => {
    if (!modal) return;
    setActionLoading(true);
    try {
      if (modal.tipo === 'desactivar') {
        const nuevoEstado = modal.salon.estado === 'Activo' ? 'Inactivo' : 'Activo';
        await toggleSalonStatus(modal.salon.id, nuevoEstado);
        handleShowToast(`Salón ${nuevoEstado.toLowerCase()} correctamente.`);
      } else if (modal.tipo === 'eliminar') {
        await deleteSalon(modal.salon.id);
        handleShowToast('Salón eliminado correctamente.');
      }
      setModal(null);
    } catch (err) {
      handleShowToast(err.message || 'Error al procesar la acción', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Aplicar filtros locales adicionales (ya los aplica el backend, pero lo dejamos por si acaso)
  let filtrados = salones.filter((s) => {
    const matchBusqueda = s.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const matchEstado = filtroEstado === "Todos" || s.estado === filtroEstado;
    const matchPropietario = filtroPropietario === "Todos" || s.propietario === filtroPropietario;
    const matchCapacidad = filtroCapacidad === "Todos" ||
      (filtroCapacidad === "Pequeño (< 100)" && s.capacidad < 100) ||
      (filtroCapacidad === "Mediano (100-200)" && s.capacidad >= 100 && s.capacidad <= 200) ||
      (filtroCapacidad === "Grande (> 200)" && s.capacidad > 200);

    return matchBusqueda && matchEstado && matchPropietario && matchCapacidad;
  });

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Salones</h1>
          <div className="text-sm text-gray-500">
            Total: <span className="font-semibold text-gray-900">{filtrados.length}</span> salones
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar salón..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option>Todos</option>
            <option>Activo</option>
            <option>Inactivo</option>
            <option>Pendiente</option>
          </select>

          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
            value={filtroPropietario}
            onChange={(e) => setFiltroPropietario(e.target.value)}
          >
            {propietariosUnicos.map(p => <option key={p}>{p}</option>)}
          </select>

          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
            value={filtroCapacidad}
            onChange={(e) => setFiltroCapacidad(e.target.value)}
          >
            <option>Todos</option>
            <option>Pequeño (&lt; 100)</option>
            <option>Mediano (100-200)</option>
            <option>Grande (&gt; 200)</option>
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
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center whitespace-nowrap disabled:opacity-50"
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

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 text-green-600 animate-spin" />
        </div>
      ) : (
        <>
          {/* Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtrados.map((s) => (
              <div key={s.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="bg-gradient-to-br from-green-400 to-green-600 p-3 rounded-full">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-gray-900">{s.nombre}</h2>
                        <p className="text-sm text-gray-500">{s.propietario}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${s.estado === "Activo" ? "bg-green-100 text-green-700" :
                      s.estado === "Pendiente" ? "bg-yellow-100 text-yellow-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                      {s.estado}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" /> Capacidad
                      </span>
                      <span className="font-semibold text-gray-900">{s.capacidad} personas</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" /> Ubicación
                      </span>
                      <span className="font-medium text-gray-900 text-right text-xs">{s.ubicacion}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-400" /> Precio desde
                      </span>
                      <span className="font-semibold text-green-600">${s.precio.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" /> Reservas
                      </span>
                      <span className="font-medium text-gray-900">{s.reservas} este mes</span>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2 pt-4 border-t">
                    <button
                      onClick={() => handleVerDetalles(s)}
                      disabled={actionLoading}
                      className="flex-1 py-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
                    >
                      {actionLoading ? <Loader className="w-4 h-4 animate-spin"/>  : <Eye className="w-4 h-4" />} Ver
                    </button>
                    {/* Boton Editar Removido por Seguridad Administrativa */}
                    <button
                      onClick={() => setModal({ tipo: "desactivar", salon: s })}
                      className={`py-2 px-3 rounded-lg flex items-center justify-center transition-colors ${
                        s.estado === 'Activo' 
                          ? 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100' 
                          : 'bg-green-50 text-green-600 hover:bg-green-100'
                      }`}
                      title={s.estado === 'Activo' ? "Desactivar" : "Activar"}
                    >
                      {s.estado === 'Activo' ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => setModal({ tipo: "eliminar", salon: s })}
                      className="py-2 px-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                      title="Eliminar permanentemente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filtrados.length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No se encontraron salones</p>
            </div>
          )}

          {/* Modal mejorado */}
          {modal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header del Modal */}
                <div className="relative h-40 bg-gradient-to-r from-green-500 to-emerald-600 rounded-t-2xl overflow-hidden">
                  {modal.salon.foto_principal ? (
                    <img 
                      src={modal.salon.foto_principal} 
                      alt={modal.salon.nombre} 
                      className="w-full h-full object-cover opacity-60"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Building2 className="w-20 h-20 text-white/30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                    <div className="flex justify-between items-end">
                      <div>
                        <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md mb-2 inline-block ${
                          modal.salon.estado === "Activo" ? "bg-green-500 text-white" :
                          modal.salon.estado === "Pendiente" ? "bg-yellow-500 text-white" : "bg-red-500 text-white"
                        }`}>
                          {modal.salon.estado}
                        </span>
                        <h3 className="text-2xl font-bold text-white">{modal.salon.nombre}</h3>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setModal(null)}
                    className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition-colors"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-8">
                  {modal.tipo === "ver" && (
                    <div className="space-y-8">
                      {/* Grid de Información Principal */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 italic">
                          <p className="text-[10px] uppercase text-gray-500 font-bold mb-1 flex items-center gap-1">
                            <Users className="w-3 h-3" /> Capacidad
                          </p>
                          <p className="text-lg font-bold text-gray-900">{modal.salon.capacidad} <span className="text-xs font-normal">pax</span></p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                          <p className="text-[10px] uppercase text-gray-500 font-bold mb-1 flex items-center gap-1">
                            <DollarSign className="w-3 h-3" /> Precio Desde
                          </p>
                          <p className="text-lg font-bold text-green-600">${modal.salon.precio.toLocaleString()}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                          <p className="text-[10px] uppercase text-gray-500 font-bold mb-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> Mes Actual
                          </p>
                          <p className="text-lg font-bold text-purple-600">{modal.salon.reservas} <span className="text-xs font-normal">res</span></p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                          <p className="text-[10px] uppercase text-gray-500 font-bold mb-1 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Histórico
                          </p>
                          <p className="text-lg font-bold text-blue-600">{modal.salon.total_reservas} <span className="text-xs font-normal">total</span></p>
                        </div>
                      </div>

                      {/* Descripción */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                          <Info className="w-4 h-4 text-green-600" /> Descripción del Salón
                        </h4>
                        <p className="text-sm text-gray-600 leading-relaxed bg-gray-50/50 p-4 rounded-xl border border-dashed">
                          {modal.salon.descripcion || "Sin descripción proporcionada."}
                        </p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-8 pt-4">
                        {/* Ubicación Detallada */}
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                            <MapIcon className="w-4 h-4 text-green-600" /> Ubicación y Dirección
                          </h4>
                          <div className="space-y-3 bg-white border rounded-xl p-4 shadow-sm">
                            <div className="flex items-start gap-3">
                              <MapPin className="w-4 h-4 text-red-500 mt-1 shrink-0" />
                              <div>
                                <p className="text-xs text-gray-500">Dirección Exacta</p>
                                <p className="text-sm font-medium">{modal.salon.direccion}</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-3 pl-7">
                              <div>
                                <p className="text-xs text-gray-500">Localidad / Zona</p>
                                <p className="text-sm font-medium">{modal.salon.localidad}, {modal.salon.departamento}</p>
                                <p className="text-xs text-gray-400">{modal.salon.provincia}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Propietario */}
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                            <Users className="w-4 h-4 text-green-600" /> Información del Propietario
                          </h4>
                          <div className="space-y-4 bg-white border rounded-xl p-4 shadow-sm">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold">
                                {modal.salon.propietario_nombre?.[0]}{modal.salon.propietario_apellido?.[0]}
                              </div>
                              <div>
                                <p className="text-sm font-bold">{modal.salon.propietario}</p>
                                <p className="text-[10px] text-gray-500 uppercase tracking-tighter">Propietario Verificado</p>
                              </div>
                            </div>
                            <div className="space-y-2 pt-2 border-t text-sm">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Mail className="w-3.5 h-3.5" /> {modal.salon.propietario_email}
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <Phone className="w-3.5 h-3.5" /> {modal.salon.propietario_telefono || 'No proporcionado'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Galería Adicional */}
                      {modal.salon.fotos && modal.salon.fotos.length > 0 && (
                        <div>
                          <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-green-600" /> Galería de Imágenes
                          </h4>
                          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300">
                            {modal.salon.fotos.map(foto => (
                              <img key={foto.id} src={foto.url} alt="Foto salón" className="w-24 h-24 object-cover rounded-xl border border-gray-100 shadow-sm flex-shrink-0" />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Servicios y Turnos (Dos Columnas) */}
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Servicios */}
                        {modal.salon.servicios && modal.salon.servicios.incluidos && (
                          <div className="bg-white border rounded-xl shadow-sm p-4">
                            <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2 border-b pb-2">
                              <Star className="w-4 h-4 text-yellow-500" /> Servicios Incluidos
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {modal.salon.servicios.incluidos.length > 0 ? (
                                modal.salon.servicios.incluidos.map(s => (
                                  <span key={s.id} className="text-[11px] font-medium bg-green-50 text-green-700 px-2 py-1.5 rounded-lg border border-green-100">
                                    {s.nombre}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-gray-400">Sin servicios agregados</span>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Turnos */}
                        {modal.salon.turnos && (
                          <div className="bg-white border rounded-xl shadow-sm p-4">
                            <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2 border-b pb-2">
                              <Clock className="w-4 h-4 text-blue-500" /> Turnos Disponibles
                            </h4>
                            <div className="space-y-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200">
                              {modal.salon.turnos.length > 0 ? (
                                modal.salon.turnos.map(t => (
                                  <div key={t.id} className="flex justify-between items-center text-xs p-2 rounded-lg bg-gray-50 border border-gray-100">
                                    <div className="flex flex-col">
                                      <span className="font-bold text-gray-800">{t.nombre}</span>
                                      <span className="text-gray-500">{t.hora_inicio.slice(0,5)} a {t.hora_fin.slice(0,5)} hs</span>
                                    </div>
                                    <div className="text-right">
                                      <span className="font-bold text-green-600">${parseFloat(t.precio).toLocaleString()}</span>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <span className="text-xs text-gray-400">El propietario no configuro ningún turno aún.</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Footer Info */}
                      <div className="flex items-center justify-between pt-6 border-t text-[11px] text-gray-400">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5" /> 
                          Registrado el {new Date(modal.salon.created_at).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2">
                          <ExternalLink className="w-3.5 h-3.5" />
                          ID: {modal.salon.id}
                        </div>
                      </div>
                    </div>
                  )}

                  {modal.tipo === "desactivar" && (
                    <div className="py-4 text-center">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                        modal.salon.estado === 'Activo' ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'
                      }`}>
                        {modal.salon.estado === 'Activo' ? <XCircle className="w-10 h-10" /> : <CheckCircle className="w-10 h-10" />}
                      </div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2">
                        {modal.salon.estado === 'Activo' ? '¿Confirmar Desactivación?' : '¿Confirmar Activación?'}
                      </h4>
                      <p className="text-gray-600 max-w-sm mx-auto">
                        {modal.salon.estado === 'Activo' 
                          ? <>Al desactivar <span className="font-bold text-gray-900">{modal.salon.nombre}</span>, dejará de ser visible para los clientes pero mantendrá toda su información y reservas.</>
                          : <>Al activar <span className="font-bold text-gray-900">{modal.salon.nombre}</span>, volverá a estar disponible para recibir clientes y su información será pública nuevamente.</>
                        }
                      </p>
                    </div>
                  )}

                  {modal.tipo === "eliminar" && (
                    <div className="py-4 text-center">
                      <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Trash2 className="w-10 h-10" />
                      </div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2 font-mono">⚠️ ACCIÓN CRÍTICA ⚠️</h4>
                      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mt-4 text-left">
                        <p className="text-red-800 text-sm leading-relaxed">
                          Estás a punto de eliminar permanentemente el salón <span className="font-black underline">{modal.salon.nombre}</span>.
                          Esta acción:
                        </p>
                        <ul className="list-disc pl-5 mt-3 text-red-700 text-xs space-y-1">
                          <li>Borrará todas las fotos y galerías asociadas.</li>
                          <li>Eliminará el historial de {modal.salon.total_reservas} reservas.</li>
                          <li>No se puede deshacer de ninguna manera.</li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Acciones principales del Modal */}
                  <div className="flex gap-4 mt-10">
                    <button
                      onClick={() => setModal(null)}
                      className="flex-1 px-6 py-4 bg-gray-100 text-gray-600 rounded-2xl hover:bg-gray-200 font-bold transition-all"
                    >
                      {modal.tipo === "ver" ? "Entendido" : "Cancelar"}
                    </button>
                    {modal.tipo !== "ver" && (
                      <button
                        onClick={handleConfirmarAccion}
                        disabled={actionLoading}
                        className={`flex-1 flex justify-center items-center px-6 py-4 rounded-2xl text-white font-bold shadow-lg transform hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
                          modal.tipo === "eliminar" ? "bg-red-600 shadow-red-200" :
                          modal.tipo === "desactivar" ? "bg-yellow-500 shadow-yellow-200" :
                          "bg-green-600 shadow-green-200"
                        }`}
                      >
                        {actionLoading ? <Loader className="w-5 h-5 animate-spin" /> : "Confirmar Acción"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SalonesAdmin;