import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  Building2,
  TrendingUp,
  DollarSign,
  UserCheck,
  AlertCircle,
  FileCheck,
  Flag,
  Activity,
  Calendar,
  Eye,
  Loader2
} from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import Swal from 'sweetalert2';


const DashboardAdmin = ({ user }) => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [actividadReciente, setActividadReciente] = useState([]);
  const [tendenciaReservas, setTendenciaReservas] = useState([]);
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState(6);
  const [loading, setLoading] = useState(true);
  const [loadingTendencia, setLoadingTendencia] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await adminApi.getDashboardStats();

        if (response.success) {
          setDashboardStats(response.data);
          setActividadReciente(response.data.actividadReciente || []);
        } else {
          setError('Error al cargar las estadísticas');
        }
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setError(err.message || 'Error al conectar con el servidor');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  useEffect(() => {
    const fetchTendenciaReservas = async () => {
      try {
        setLoadingTendencia(true);
        const response = await adminApi.getTendenciaReservas(periodoSeleccionado);

        if (response.success) {
          setTendenciaReservas(response.data);
        }
      } catch (err) {
        console.error('Error fetching tendencia:', err);
      } finally {
        setLoadingTendencia(false);
      }
    };

    fetchTendenciaReservas();
  }, [periodoSeleccionado]);

  // Mostrar loader mientras carga
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando estadísticas...</p>
        </div>
      </div>
    );
  }

  // Mostrar error si hay uno
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center space-x-3">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <div>
            <h3 className="font-semibold text-red-900">Error al cargar el dashboard</h3>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Si no hay datos, mostrar mensaje
  if (!dashboardStats) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <p className="text-yellow-800">No hay datos disponibles</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <Shield className="w-8 h-8 mr-3 text-purple-600" />
          Panel Administrativo
        </h1>
        <p className="text-gray-600 mt-1">Vista general de la plataforma Eventum</p>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Usuarios Totales</p>
              <p className="text-3xl font-bold mt-1">{dashboardStats.totalUsuarios}</p>
              <p className="text-purple-100 text-sm mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{dashboardStats.cambioUsuarios}% este mes
              </p>
            </div>
            <div className="bg-purple-400 bg-opacity-30 p-3 rounded-lg">
              <Users className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Propietarios</p>
              <p className="text-3xl font-bold mt-1">{dashboardStats.totalPropietarios}</p>
              <p className="text-blue-100 text-sm mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{dashboardStats.cambioPropietarios}% este mes
              </p>
            </div>
            <div className="bg-blue-400 bg-opacity-30 p-3 rounded-lg">
              <UserCheck className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Salones Activos</p>
              <p className="text-3xl font-bold mt-1">{dashboardStats.salonesActivos}/{dashboardStats.totalSalones}</p>
              <p className="text-emerald-100 text-sm mt-2">
                {((dashboardStats.salonesActivos / dashboardStats.totalSalones) * 100).toFixed(0)}% operativos
              </p>
            </div>
            <div className="bg-emerald-400 bg-opacity-30 p-3 rounded-lg">
              <Building2 className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Ingresos del Mes</p>
              <p className="text-3xl font-bold mt-1">${(dashboardStats.ingresosMes / 1000).toFixed(0)}k</p>
              <p className="text-orange-100 text-sm mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{dashboardStats.cambioIngresos}% vs mes anterior
              </p>
            </div>
            <div className="bg-orange-400 bg-opacity-30 p-3 rounded-lg">
              <DollarSign className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Alertas y acciones rápidas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
            Acciones Pendientes
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <FileCheck className="w-5 h-5 text-orange-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Solicitudes de Salones</p>
                  <p className="text-sm text-gray-600">{dashboardStats.solicitudesPendientes} pendientes de revisión</p>
                </div>
              </div>
              <div className="bg-orange-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                {dashboardStats.solicitudesPendientes}
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="bg-red-100 p-2 rounded-lg">
                  <Flag className="w-5 h-5 text-red-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Reportes de Chat</p>
                  <p className="text-sm text-gray-600">{dashboardStats.reportesSinResolver} reportes sin resolver</p>
                </div>
              </div>
              <div className="bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                {dashboardStats.reportesSinResolver}
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Eye className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Usuarios Nuevos Hoy</p>
                  <p className="text-sm text-gray-600">{dashboardStats.usuariosNuevosHoy} registros en las últimas 24h</p>
                </div>
              </div>
              <div className="bg-blue-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                {dashboardStats.usuariosNuevosHoy}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Activity className="w-5 h-5 mr-2 text-blue-500" />
            Actividad Reciente
          </h3>
          <div className="space-y-4">
            {actividadReciente.map((actividad, index) => (
              <div key={index} className="flex items-start space-x-3 pb-3 border-b border-gray-100 last:border-0">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${actividad.tipo === 'success' ? 'bg-green-500' :
                  actividad.tipo === 'warning' ? 'bg-orange-500' :
                    'bg-blue-500'
                  }`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">{actividad.texto}</p>
                  <p className="text-xs text-gray-500 mt-1">{actividad.tiempo}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Estadísticas detalladas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-emerald-600" />
            Reservas Este Mes
          </h4>
          <p className="text-3xl font-bold text-gray-900 mb-4">{dashboardStats.reservasMes}</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Tasa de conversión</span>
              <span className="font-semibold text-emerald-600">{dashboardStats.tasaConversion}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-2 rounded-full"
                style={{ width: `${dashboardStats.tasaConversion}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-gray-600">Promedio por salón</span>
              <span className="font-semibold text-gray-900">
                {(dashboardStats.reservasMes / dashboardStats.salonesActivos).toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2 text-blue-600" />
            Usuarios Activos
          </h4>
          <p className="text-3xl font-bold text-gray-900 mb-4">{dashboardStats.usuariosActivos}</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total registrados</span>
              <span className="font-semibold text-gray-900">{dashboardStats.totalUsuarios}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Tasa de actividad</span>
              <span className="font-semibold text-blue-600">
                {((dashboardStats.usuariosActivos / dashboardStats.totalUsuarios) * 100).toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full"
                style={{ width: `${(dashboardStats.usuariosActivos / dashboardStats.totalUsuarios) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
            Crecimiento
          </h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <span className="text-sm text-gray-700 font-medium">Usuarios</span>
              <span className="text-sm font-bold text-green-600 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                +{dashboardStats.cambioUsuarios}%
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-sm text-gray-700 font-medium">Reservas</span>
              <span className="text-sm font-bold text-green-600 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                +{dashboardStats.cambioReservas}%
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <span className="text-sm text-gray-700 font-medium">Ingresos</span>
              <span className="text-sm font-bold text-green-600 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                +{dashboardStats.cambioIngresos}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico de tendencias */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Tendencia de Reservas</h3>
          <div className="flex space-x-2">
            {[1, 3, 6, 12].map((periodo) => (
              <button
                key={periodo}
                onClick={() => setPeriodoSeleccionado(periodo)}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${periodoSeleccionado === periodo
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                {periodo === 12 ? '1 Año' : periodo === 1 ? 'Este Mes' : `${periodo} Meses`}
              </button>
            ))}
          </div>
        </div>

        {loadingTendencia ? (
          <div className="h-72 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
          </div>
        ) : (
          <div className="h-72 w-full">
            {tendenciaReservas.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tendenciaReservas} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis 
                    dataKey="mes" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#6b7280', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#6b7280', fontSize: 12 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#f9fafb' }}
                    contentStyle={{ 
                      borderRadius: '12px', 
                      border: 'none', 
                      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                      fontSize: '12px'
                    }}
                  />
                  <Bar 
                    dataKey="total" 
                    fill="#8b5cf6" 
                    radius={[6, 6, 0, 0]} 
                    barSize={32}
                    name="Reservas"
                  >
                    {tendenciaReservas.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === tendenciaReservas.length - 1 ? '#7c3aed' : '#8b5cf6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full flex items-center justify-center text-gray-400 h-full">
                No hay datos disponibles
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardAdmin;