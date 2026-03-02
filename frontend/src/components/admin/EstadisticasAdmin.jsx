import React, { useState, useEffect } from 'react';
import { 
  Users, Building2, DollarSign, TrendingUp, 
  Calendar, CheckCircle, Clock, Loader2, AlertCircle, Download
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminApi } from '../../api/adminApi.js';
import Swal from 'sweetalert2';
import html2pdf from 'html2pdf.js';

const EstadisticasAdmin = () => {
  const [stats, setStats] = useState(null);
  const [tendencia, setTendencia] = useState([]);
  const [topSalones, setTopSalones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState(6);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Ejecutamos las peticiones necesarias.
        const results = await Promise.allSettled([
          adminApi.getDashboardStats(),
          adminApi.getTendenciaReservas(periodo)
        ]);

        const statsRes = results[0];
        const tendenciaRes = results[1];

        if (statsRes.status === 'fulfilled' && statsRes.value.success) {
          setStats(statsRes.value.data);
          if (statsRes.value.data.topSalones) {
            setTopSalones(statsRes.value.data.topSalones);
          }
        } else {
          const reason = statsRes.status === 'rejected' ? statsRes.reason.message : statsRes.value?.message;
          console.error('Error fetching dashboard stats:', reason);
          if (reason?.includes('403')) setError('Tu sesión podría haber expirado o no tienes permisos suficientes.');
        }

        if (tendenciaRes.status === 'fulfilled' && tendenciaRes.value.success) {
          setTendencia(tendenciaRes.value.data);
        } else if (tendenciaRes.status === 'rejected') {
          console.error('Error fetching trend:', tendenciaRes.reason.message);
        }

        // Si falló la métrica principal, mostramos error
        if (statsRes.status === 'rejected' || (statsRes.status === 'fulfilled' && !statsRes.value.success)) {
          setError(prev => prev || 'No se pudieron cargar algunas estadísticas principales');
        }

      } catch (err) {
        console.error('Error fetching stats:', err);
        setError('Error de conexión con el servidor');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [periodo]);

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando estadísticas detalladas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-6 rounded-xl border border-red-200 flex items-center gap-3">
        <AlertCircle className="text-red-600 w-6 h-6" />
        <div>
           <p className="font-semibold text-red-900">Error</p>
           <p className="text-red-700 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const cards = [
    { 
      label: "Usuarios Totales", 
      valor: stats?.totalUsuarios?.toLocaleString() || "0", 
      cambio: `${stats?.cambioUsuarios >= 0 ? '+' : ''}${stats?.cambioUsuarios}%`,
      icon: Users, 
      color: "bg-purple-500",
      tendencia: stats?.cambioUsuarios >= 0 ? 'up' : 'down'
    },
    { 
      label: "Salones Activos", 
      valor: stats?.salonesActivos || "0", 
      cambio: `${stats?.totalSalones || 0} registrados`,
      icon: Building2, 
      color: "bg-blue-500",
      tendencia: 'up'
    },
    { 
      label: "Ingresos Mensuales", 
      valor: `$${(stats?.ingresosMes || 0).toLocaleString()}`, 
      cambio: `${stats?.cambioIngresos >= 0 ? '+' : ''}${stats?.cambioIngresos}%`,
      icon: DollarSign, 
      color: "bg-green-500",
      tendencia: stats?.cambioIngresos >= 0 ? 'up' : 'down'
    },
    { 
      label: "Reservas del Mes", 
      valor: stats?.reservasMes || "0", 
      cambio: `${stats?.cambioReservas >= 0 ? '+' : ''}${stats?.cambioReservas}%`,
      icon: Calendar, 
      color: "bg-orange-500",
      tendencia: stats?.cambioReservas >= 0 ? 'up' : 'down'
    },
    { 
      label: "Tasa de Conversión", 
      valor: `${stats?.tasaConversion || 0}%`, 
      cambio: "Aprobadas vs Totales",
      icon: CheckCircle, 
      color: "bg-teal-500",
      tendencia: 'up'
    },
    { 
      label: "Usuarios Hoy", 
      valor: stats?.usuariosNuevosHoy || "0", 
      cambio: "Registros 24h",
      icon: Clock, 
      color: "bg-indigo-500",
      tendencia: "up"
    },
  ];

  const handleExportPDF = () => {
    const element = document.getElementById('reporte-estadisticas-admin');
    if (!element) return;
    
    // Configurar swal para mostrar que está procesando
    Swal.fire({
      title: 'Generando PDF',
      text: 'Por favor espera unos segundos...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const opt = {
      margin:       [10, 10, 10, 10],
      filename:     `estadisticas_admin_${new Date().toISOString().split('T')[0]}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
      Swal.close();
      Swal.fire({
        icon: 'success',
        title: '¡Reporte Generado!',
        text: 'Tu archivo PDF se ha descargado exitosamente.',
        timer: 2000,
        showConfirmButton: false
      });
    });
  };

  return (
    <div id="reporte-estadisticas-admin" className="space-y-6 bg-gray-50 p-4 rounded-xl">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Centro de Estadísticas</h1>
        <div data-html2canvas-ignore="true" className="flex items-center gap-4">
          <span className="text-sm text-gray-500">Filtrar por:</span>
          <select 
            className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none bg-white font-medium shadow-sm transition-all"
            value={periodo}
            onChange={(e) => setPeriodo(Number(e.target.value))}
          >
            <option value={1}>Este mes</option>
            <option value={3}>Últimos 3 meses</option>
            <option value={6}>Últimos 6 meses</option>
            <option value={12}>Último año</option>
          </select>
          <button 
            onClick={handleExportPDF}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-900 text-white rounded-lg font-bold hover:bg-gray-800 transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
             <Download className="w-4 h-4" />
             <span>Reporte PDF</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((c, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-gray-500 text-sm mb-1">{c.label}</p>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">{c.valor}</h2>
                <div className="flex items-center gap-1">
                  <TrendingUp className={`w-4 h-4 ${c.tendencia === 'up' ? 'text-green-600' : 'text-red-600 rotate-180'}`} />
                  <span className={`text-sm font-medium ${c.tendencia === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {c.cambio}
                  </span>
                  <span className="text-xs text-gray-400 ml-1">vs mes anterior</span>
                </div>
              </div>
              <div className={`${c.color} p-4 rounded-full text-white shadow-lg`}>
                <c.icon className="w-8 h-8" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Gráficos */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Tendencia Histórica</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-xs text-gray-500">Ingresos</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-xs text-gray-500">Reservas</span>
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            {tendencia && tendencia.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={tendencia}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="mes" stroke="#6b7280" style={{ fontSize: '12px' }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                      fontSize: '12px'
                    }}
                    formatter={(value, name) => [
                      name === 'ingresos' ? `$${(Number(value) || 0).toLocaleString()}` : value,
                      name === 'ingresos' ? 'Ingresos' : 'Reservas'
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="ingresos" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    name="ingresos"
                    dot={{ fill: '#10b981', r: 4, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="reservas" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    name="reservas"
                    dot={{ fill: '#3b82f6', r: 4, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <Activity className="w-8 h-8 mb-2 opacity-20" />
                <p>No hay datos de tendencia para este periodo</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 min-h-[400px]">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Top 5 Salones Más Reservados</h3>
          <div className="h-[300px] w-full">
            {topSalones && topSalones.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topSalones} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="nombre" 
                    type="category" 
                    stroke="#4b5563" 
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={120}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f9fafb' }}
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                      fontSize: '11px'
                    }}
                  />
                  <Bar 
                    dataKey="reservas" 
                    fill="#8b5cf6" 
                    radius={[0, 4, 4, 0]}
                    barSize={20}
                    name="Total Reservas"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <Building2 className="w-8 h-8 mb-2 opacity-20" />
                <p>No hay registros de salones disponibles</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resumen adicional */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200 shadow-sm">
          <h3 className="text-sm font-medium text-green-800 mb-2">Ingresos Mes Actual</h3>
          <p className="text-3xl font-bold text-green-900 mb-1">
            ${(stats?.ingresosMes || 0).toLocaleString()}
          </p>
          <p className="text-sm text-green-700 flex items-center">
            <TrendingUp className="w-4 h-4 mr-1" />
            {stats?.cambioIngresos >= 0 ? '+' : ''}{stats?.cambioIngresos}% vs mes ant.
          </p>
        </div>
        
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200 shadow-sm">
          <h3 className="text-sm font-medium text-blue-800 mb-2">Salones Solicitantes</h3>
          <p className="text-3xl font-bold text-blue-900 mb-1">{stats?.solicitudesPendientes}</p>
          <p className="text-sm text-blue-700">Esperando revisión administrativa</p>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200 shadow-sm">
          <h3 className="text-sm font-medium text-purple-800 mb-2">Ticket Promedio</h3>
          <p className="text-3xl font-bold text-purple-900 mb-1">
            ${stats?.reservasMes > 0 ? Math.round(stats.ingresosMes / stats.reservasMes).toLocaleString() : '0'}
          </p>
          <p className="text-sm text-purple-700">Por reserva este mes</p>
        </div>
      </div>
    </div>
  );
};

export default EstadisticasAdmin;