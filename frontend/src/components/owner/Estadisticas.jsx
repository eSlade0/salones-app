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
  RefreshCw
} from 'lucide-react';
import { useEstadisticas } from '../../hooks/useEstadisticas';
import { Building2 } from 'lucide-react';

const Estadisticas = ({ salonId = null, salones = [], onSalonChange }) => {
  const { estadisticas, loading, error, refetch } = useEstadisticas(salonId);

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

  const MetricaCard = ({ titulo, valor, cambio, icono: Icon, periodo, formato = 'numero' }) => {
    const esPositivo = cambio > 0;
    const valorFormateado = formato === 'dinero'
      ? `$${valor.toLocaleString()}`
      : formato === 'porcentaje'
        ? `${valor}%`
        : valor.toLocaleString();

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">{titulo}</p>
            <p className="text-3xl font-bold text-gray-900">{valorFormateado}</p>
            <div className="flex items-center space-x-1 mt-2">
              {cambio !== 0 && (
                <>
                  {esPositivo ? (
                    <ArrowUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <ArrowDown className="w-4 h-4 text-red-500" />
                  )}
                  <span className={`text-sm font-medium ${esPositivo ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.abs(cambio)}%
                  </span>
                </>
              )}
              <span className="text-sm text-gray-500">{periodo}</span>
            </div>
          </div>
          <div className={`p-3 rounded-full ${titulo.includes('Visitas') ? 'bg-blue-100' :
              titulo.includes('Reservas') ? 'bg-green-100' :
                titulo.includes('Conversión') ? 'bg-purple-100' :
                  'bg-yellow-100'
            }`}>
            <Icon className={`w-6 h-6 ${titulo.includes('Visitas') ? 'text-blue-600' :
                titulo.includes('Reservas') ? 'text-green-600' :
                  titulo.includes('Conversión') ? 'text-purple-600' :
                    'text-yellow-600'
              }`} />
          </div>
        </div>
      </div>
    );
  };

  const GraficoBarras = () => {
    const reservasPorMes = estadisticas.reservasPorMes || [];
    const maxValor = Math.max(...reservasPorMes.map(item => item.valor), 1);

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Reservas por Mes</h3>
          <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
            <option>Últimos 6 meses</option>
            <option>Este año</option>
          </select>
        </div>

        {reservasPorMes.length > 0 ? (
          <div className="flex items-end space-x-4 h-64">
            {reservasPorMes.map((item, index) => {
              const altura = (item.valor / maxValor) * 100;
              return (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div
                    className="w-full bg-green-500 rounded-t-lg transition-all duration-300 hover:bg-green-600 cursor-pointer relative group"
                    style={{ height: `${altura}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.valor}
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-600 font-medium">{item.mes}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-500">
            No hay datos de reservas
          </div>
        )}
      </div>
    );
  };

  const ResenasRecientes = () => {
    const resenas = estadisticas.resenas?.recientes || [];
    const promedioTotal = estadisticas.resenas?.promedio || 0;
    const totalResenas = estadisticas.resenas?.total || 0;

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Reseñas Recientes</h3>
          <div className="flex items-center space-x-2">
            <Star className="w-5 h-5 text-yellow-500 fill-current" />
            <span className="font-semibold text-gray-900">{promedioTotal}</span>
            <span className="text-sm text-gray-500">({totalResenas} reseñas)</span>
          </div>
        </div>

        {resenas.length > 0 ? (
          <div className="space-y-4">
            {resenas.map((resena) => (
              <div key={resena.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-700">{resena.avatar}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-gray-900">{resena.cliente}</h4>
                      <span className="text-sm text-gray-500">{formatearFechaRelativa(resena.fecha)}</span>
                    </div>
                    <div className="flex items-center space-x-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < resena.calificacion ? 'text-yellow-500 fill-current' : 'text-gray-300'
                            }`}
                        />
                      ))}
                      <span className="text-sm font-medium text-gray-700 ml-2">{resena.calificacion}</span>
                    </div>
                    <p className="text-gray-600 text-sm">{resena.comentario}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No hay reseñas todavía
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-emerald-600 mx-auto mb-2" />
          <p className="text-gray-600">Cargando estadísticas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={refetch}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const { metricas, rendimiento, clientes, ingresos } = estadisticas;

  return (
  <div className="space-y-6">
    {/* Header */}
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Estadísticas</h1>
        <p className="text-gray-600">Análisis detallado del rendimiento de tu salón</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Selector de Salón */}
        {salones.length > 0 && onSalonChange && (
          <div className="flex items-center space-x-3 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
            <Building2 className="w-5 h-5 text-gray-400" />
            <select
              value={salonId || ''}
              onChange={(e) => onSalonChange(e.target.value ? parseInt(e.target.value) : '')}
              className="border-none text-sm font-medium text-gray-700 focus:ring-0 cursor-pointer bg-transparent outline-none min-w-[200px]"
            >
              <option value="">Todos los salones</option>
              {salones.map(salon => (
                <option key={salon.id} value={salon.id}>{salon.nombre}</option>
              ))}
            </select>
          </div>
        )}

        <div className="flex space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span>Filtrar</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </button>
          <button
            onClick={refetch}
            className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Actualizar</span>
          </button>
        </div>
      </div>
    </div> {/* 👈 Cierra el header */}

    {/* Métricas principales - AHORA FUERA DEL HEADER */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <MetricaCard
        titulo="Visitas Totales"
        valor={metricas.visitasTotales.valor}
        cambio={metricas.visitasTotales.cambio}
        periodo={metricas.visitasTotales.periodo}
        icono={Eye}
      />
      <MetricaCard
        titulo="Reservas Totales"
        valor={metricas.reservasTotales.valor}
        cambio={metricas.reservasTotales.cambio}
        periodo={metricas.reservasTotales.periodo}
        icono={Calendar}
      />
      <MetricaCard
        titulo="Tasa de Conversión"
        valor={metricas.tasaConversion.valor}
        cambio={metricas.tasaConversion.cambio}
        periodo={metricas.tasaConversion.periodo}
        icono={TrendingUp}
        formato="porcentaje"
      />
      <MetricaCard
        titulo="Ingresos Promedio"
        valor={metricas.ingresosPromedio.valor}
        cambio={metricas.ingresosPromedio.cambio}
        periodo={metricas.ingresosPromedio.periodo}
        icono={DollarSign}
        formato="dinero"
      />
    </div>

    {/* Gráfico de reservas */}
    <GraficoBarras />

    {/* Reseñas recientes */}
    <ResenasRecientes />

    {/* Estadísticas adicionales */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Rendimiento Mensual</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Eventos realizados</span>
            <span className="font-semibold">{rendimiento.eventosRealizados}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Horas ocupadas</span>
            <span className="font-semibold">{rendimiento.horasOcupadas}h</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Ocupación promedio</span>
            <span className="font-semibold text-emerald-600">{rendimiento.ocupacionPromedio}%</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Clientes</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Nuevos clientes</span>
            <span className="font-semibold">{clientes.nuevos}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Clientes recurrentes</span>
            <span className="font-semibold">{clientes.recurrentes}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Satisfacción</span>
            <span className="font-semibold text-emerald-600">{estadisticas.resenas?.promedio || 0}/5</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ingresos</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Este mes</span>
            <span className="font-semibold">${ingresos.mesActual.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Mes anterior</span>
            <span className="font-semibold">${ingresos.mesAnterior.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Crecimiento</span>
            <span className={`font-semibold ${ingresos.crecimiento >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {ingresos.crecimiento >= 0 ? '+' : ''}{ingresos.crecimiento}%
            </span>
          </div>
        </div>
      </div>
</div>
  </div>
  ); 
};

export default Estadisticas;