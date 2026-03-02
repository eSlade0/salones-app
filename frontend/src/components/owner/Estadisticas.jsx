import React from 'react';
import {
  TrendingUp,
  Eye,
  Calendar,
  DollarSign,
  Star,
  ArrowUp,
  ArrowDown,
  Filter,
  Download,
  RefreshCw,
  Building2,
  Users,
  Activity,
  FileText
} from 'lucide-react';
import { useEstadisticas } from '../../hooks/useEstadisticas';
import { estadisticasApi } from '../../api/estadisticasApi';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import Swal from 'sweetalert2';
import html2pdf from 'html2pdf.js';

const Estadisticas = ({ salonId = null, salones = [], onSalonChange }) => {
  const [periodo, setPeriodo] = React.useState('6meses');

  const { estadisticas, loading, error, refetch } = useEstadisticas(salonId, periodo);

  // Función para formatear fecha relativa
  const formatearFechaRelativa = (fecha) => {
    const ahora = new Date();
    const fechaObj = new Date(fecha);
    const diffMs = ahora - fechaObj;
    const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDias === 0) return 'Hoy';
    if (diffDias === 1) return 'Ayer';
    if (diffDias < 7) return `Hace ${diffDias} días`;
    if (diffDias < 30) return `Hace ${Math.floor(diffDias / 7)} semanas`;
    return `Hace ${Math.floor(diffDias / 30)} meses`;
  };



  const MetricaCard = ({ titulo, valor, cambio, icono: Icon, periodoLabel, formato = 'numero' }) => {
    const esPositivo = cambio > 0;
    const valorFormateado = formato === 'dinero'
      ? `$${valor.toLocaleString()}`
      : formato === 'porcentaje'
        ? `${valor}%`
        : valor.toLocaleString();

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1 font-medium">{titulo}</p>
            <p className="text-3xl font-bold text-gray-900">{valorFormateado}</p>
            <div className="flex items-center space-x-1 mt-2">
              {cambio !== 0 ? (
                <>
                  <TrendBadge cambio={cambio} />
                  <span className="text-xs text-gray-400 font-medium uppercase ml-1">{periodoLabel}</span>
                </>
              ) : (
                <span className="text-xs text-gray-400 font-medium uppercase">{periodoLabel}</span>
              )}
            </div>
          </div>
          <div className={`p-4 rounded-xl ${
              titulo.includes('Visitas') ? 'bg-blue-50 text-blue-600' :
              titulo.includes('Reservas') ? 'bg-emerald-50 text-emerald-600' :
              titulo.includes('Conversión') ? 'bg-purple-50 text-purple-600' :
              'bg-amber-50 text-amber-600'
            }`}>
            <Icon className="w-8 h-8" />
          </div>
        </div>
      </div>
    );
  };

  const TrendBadge = ({ cambio }) => {
    const esPositivo = cambio > 0;
    return (
      <div className={`flex items-center px-1.5 py-0.5 rounded-full text-xs font-bold ${
        esPositivo ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
      }`}>
        {esPositivo ? <ArrowUp className="w-3 h-3 mr-0.5" /> : <ArrowDown className="w-3 h-3 mr-0.5" />}
        {Math.abs(cambio)}%
      </div>
    );
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900 text-white p-3 rounded-xl shadow-2xl border-none outline-none">
          <p className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">
            {periodo === 'estemes' ? `Día ${label}` : label}
          </p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
            <p className="text-lg font-bold">{payload[0].value} {payload[0].value === 1 ? 'Reserva' : 'Reservas'}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const GraficoPrincipal = () => {
    const data = estadisticas.reservasPorMes || [];
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Actividad de Reservas</h3>
            <p className="text-sm text-gray-500">Tendencia histórica y demanda actual</p>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <select 
              value={periodo} 
              onChange={(e) => setPeriodo(e.target.value)}
              className="w-full md:w-auto px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold bg-gray-50 focus:ring-2 focus:ring-emerald-500 outline-none transition-all cursor-pointer shadow-sm"
            >
              <option value="estemes">Este mes (Días)</option>
              <option value="6meses">Últimos 6 meses</option>
              <option value="12meses">Último año</option>
              <option value="esteyear">Este año ({new Date().getFullYear()})</option>
            </select>
          </div>
        </div>

        <div className="h-[350px] w-full">
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="mes" 
                  axisLine={false} 
                  tickLine={false} 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  fontWeight={600}
                  tick={{ dy: 10 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  fontWeight={600}
                />
                <Tooltip 
                  content={<CustomTooltip />} 
                  cursor={{ fill: '#f8fafc', radius: 8 }}
                />
                <Bar 
                  dataKey="valor" 
                  radius={[8, 8, 0, 0]} 
                  barSize={periodo === 'estemes' ? (window.innerWidth < 768 ? 10 : 20) : 45}
                >
                  {data.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.valor > 0 ? '#10b981' : '#e2e8f0'} 
                      className="transition-all duration-300"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-100">
              <Activity className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm font-semibold">No hay datos disponibles para este periodo</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const ResenasRecientes = () => {
    const resenas = estadisticas.resenas?.recientes || [];
    const promedioTotal = estadisticas.resenas?.promedio || 0;
    const totalResenas = estadisticas.resenas?.total || 0;

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Reseñas de Clientes</h3>
          <div className="flex items-center space-x-2 bg-amber-50 px-3 py-1 rounded-full">
            <Star className="w-4 h-4 text-amber-500 fill-current" />
            <span className="font-bold text-amber-700">{promedioTotal}</span>
            <span className="text-xs text-amber-600 font-medium">({totalResenas})</span>
          </div>
        </div>

        {resenas.length > 0 ? (
          <div className="space-y-4 flex-1 overflow-y-auto max-h-[400px] pr-2 scrollbar-thin scrollbar-thumb-gray-100">
            {resenas.map((resena) => (
              <div key={resena.id} className="p-4 rounded-xl bg-gray-50/50 border border-gray-100">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-100">
                    <span className="text-xs font-bold text-white">{resena.avatar}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold text-sm text-gray-900 truncate">{resena.cliente}</h4>
                      <span className="text-[10px] font-bold text-gray-400 uppercase">{formatearFechaRelativa(resena.fecha)}</span>
                    </div>
                    <div className="flex items-center space-x-0.5 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${i < resena.calificacion ? 'text-amber-500 fill-current' : 'text-gray-200'}`}
                        />
                      ))}
                    </div>
                    <p className="text-gray-600 text-[13px] leading-relaxed line-clamp-2 italic">"{resena.comentario}"</p>
                    {resena.salon && (
                      <p className="mt-2 text-[10px] font-bold text-emerald-600 uppercase flex items-center">
                        <Building2 className="w-3 h-3 mr-1" /> {resena.salon}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-10">
            <Star className="w-12 h-12 mb-2 opacity-10" />
            <p className="text-sm font-medium">Sin reseñas recientes</p>
          </div>
        )}
      </div>
    );
  };

  if (loading && !estadisticas.reservasPorMes.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <RefreshCw className="w-10 h-10 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Sincronizando tus datos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="bg-red-50 p-8 rounded-3xl border border-red-100 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Filter className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-red-900 mb-2">¡Ups! Algo salió mal</h2>
          <p className="text-red-700 text-sm mb-6 leading-relaxed">{error}</p>
          <button
            onClick={refetch}
            className="w-full py-3 bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-200 hover:bg-red-700 transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Reintentar ahora
          </button>
        </div>
      </div>
    );
  }

  const { metricas, rendimiento, clientes, ingresos } = estadisticas;

  const handleExportPDF = () => {
    const element = document.getElementById('reporte-estadisticas');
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
      filename:     `reporte_estadisticas_${new Date().toISOString().split('T')[0]}.pdf`,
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
    <div id="reporte-estadisticas" className="space-y-8 pb-10 bg-gray-50 p-4 rounded-xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Análisis</h1>
          <p className="text-gray-500 font-medium mt-1">Monitorea el crecimiento de tu negocio en tiempo real</p>
        </div>

        <div data-html2canvas-ignore="true" className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {salones.length > 0 && onSalonChange && (
            <div className="flex items-center space-x-3 bg-white px-4 py-2.5 rounded-2xl border border-gray-100 shadow-sm flex-1 md:flex-initial">
              <Building2 className="w-5 h-5 text-emerald-500" />
              <select
                value={salonId || ''}
                onChange={(e) => onSalonChange(e.target.value ? parseInt(e.target.value) : '')}
                className="border-none text-sm font-bold text-gray-700 focus:ring-0 cursor-pointer bg-transparent outline-none min-w-[150px]"
              >
                <option value="">Vista Global</option>
                {salones.map(salon => (
                  <option key={salon.id} value={salon.id}>{salon.nombre}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex gap-2 w-full md:w-auto">
            <button 
              onClick={refetch}
              disabled={loading}
              className="p-3 bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all disabled:opacity-50"
              title="Actualizar datos"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button 
              onClick={handleExportPDF}
              className="flex-1 md:flex-initial flex items-center justify-center space-x-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200"
            >
              <Download className="w-4 h-4" />
              <span>Reporte PDF</span>
            </button>

          </div>
        </div>
      </div>

      {/* Métricas Principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <MetricaCard
          titulo="Visitas Totales"
          valor={metricas.visitasTotales.valor}
          cambio={metricas.visitasTotales.cambio}
          periodoLabel={metricas.visitasTotales.periodo}
          icono={Eye}
        />
        <MetricaCard
          titulo="Reservas Totales"
          valor={metricas.reservasTotales.valor}
          cambio={metricas.reservasTotales.cambio}
          periodoLabel={metricas.reservasTotales.periodo}
          icono={Calendar}
        />
        <MetricaCard
          titulo="Tasa de Conversión"
          valor={metricas.tasaConversion.valor}
          cambio={metricas.tasaConversion.cambio}
          periodoLabel={metricas.tasaConversion.periodo}
          icono={TrendingUp}
          formato="porcentaje"
        />
        <MetricaCard
          titulo="Ingresos Promedio"
          valor={metricas.ingresosPromedio.valor}
          cambio={metricas.ingresosPromedio.cambio}
          periodoLabel={metricas.ingresosPromedio.periodo}
          icono={DollarSign}
          formato="dinero"
        />
      </div>

      {/* Grid Principal: Gráfico y Reseñas */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2">
          <GraficoPrincipal />
        </div>
        <div>
          <ResenasRecientes />
        </div>
      </div>

      {/* Otras métricas secundarias */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-3xl p-8 text-white shadow-xl shadow-emerald-200 relative overflow-hidden group">
          <div className="relative z-10">
            <Activity className="w-10 h-10 mb-4 opacity-80" />
            <h3 className="text-xl font-bold mb-6">Eficiencia del Mes</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-emerald-100 text-xs font-bold uppercase mb-1">Eventos</p>
                <p className="text-2xl font-black">{rendimiento.eventosRealizados}</p>
              </div>
              <div>
                <p className="text-emerald-100 text-xs font-bold uppercase mb-1">Horas</p>
                <p className="text-2xl font-black">{Math.round(rendimiento.horasOcupadas)}h</p>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-emerald-400/30">
              <div className="flex justify-between items-end">
                <p className="text-sm font-bold text-emerald-500 bg-white px-3 py-1 rounded-full">{rendimiento.ocupacionPromedio}% Ocupación</p>
                <span className="text-[10px] uppercase font-black opacity-60">vs disponibilidad teórica</span>
              </div>
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white opacity-5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-purple-50 rounded-2xl">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Comunidad</h3>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Nuevos clientes</p>
                <p className="text-2xl font-black text-gray-900">{clientes.nuevos}</p>
              </div>
              <div className="w-12 h-1 bg-emerald-100 rounded-full relative">
                <div className="absolute left-0 top-0 h-full bg-emerald-500 rounded-full" style={{ width: '65%' }}></div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Fidelidad</p>
                <p className="text-2xl font-black text-gray-900">{clientes.recurrentes}</p>
              </div>
              <div className="w-12 h-1 bg-purple-100 rounded-full relative">
                <div className="absolute left-0 top-0 h-full bg-purple-500 rounded-full" style={{ width: '40%' }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-blue-50 rounded-2xl">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Rendimiento</h3>
          </div>
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-medium">Ingresos Mes Actual</span>
              <span className="text-lg font-black text-gray-900">${ingresos.mesActual.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-medium">Mes Anterior</span>
              <span className="text-lg font-bold text-gray-400">${ingresos.mesAnterior.toLocaleString()}</span>
            </div>
            <div className={`mt-4 p-4 rounded-2xl flex items-center justify-between ${ingresos.crecimiento >= 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
              <span className="text-xs font-bold uppercase">Tendencia</span>
              <div className={`flex items-center font-black ${ingresos.crecimiento >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                {ingresos.crecimiento >= 0 ? '+' : ''}{ingresos.crecimiento}%
                {ingresos.crecimiento >= 0 ? <ArrowUp className="w-4 h-4 ml-1" /> : <ArrowDown className="w-4 h-4 ml-1" />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Estadisticas;