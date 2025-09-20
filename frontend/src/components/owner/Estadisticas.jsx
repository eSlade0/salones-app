import React, { useState } from 'react';
import { 
  TrendingUp, 
  Eye, 
  Calendar, 
  DollarSign, 
  Star, 
  Users, 
  BarChart3,
  PieChart,
  ArrowUp,
  ArrowDown,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';

const Estadisticas = ({ user }) => {
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('mes');

  // Datos de las métricas principales
  const metricas = {
    visitasTotales: {
      valor: 12345,
      cambio: 15,
      periodo: 'este mes'
    },
    reservasTotales: {
      valor: 156,
      cambio: 8,
      periodo: 'este mes'
    },
    tasaConversion: {
      valor: 12.6,
      cambio: 2.1,
      periodo: 'este mes'
    },
    ingresosPromedio: {
      valor: 2450,
      cambio: 5,
      periodo: 'este mes'
    }
  };

  // Datos para el gráfico de reservas por mes
  const reservasPorMes = [
    { mes: 'Ene', valor: 18 },
    { mes: 'Feb', valor: 22 },
    { mes: 'Mar', valor: 28 },
    { mes: 'Abr', valor: 25 },
    { mes: 'May', valor: 32 },
    { mes: 'Jun', valor: 38 }
  ];

  // Datos para tipos de eventos
  const tiposEventos = [
    { tipo: 'Cumpleaños', porcentaje: 35, color: 'bg-green-500' },
    { tipo: 'Bodas', porcentaje: 28, color: 'bg-blue-500' },
    { tipo: 'Empresariales', porcentaje: 22, color: 'bg-purple-500' },
    { tipo: 'Otros', porcentaje: 15, color: 'bg-yellow-500' }
  ];

  // Reseñas recientes
  const resenasRecientes = [
    {
      id: 1,
      cliente: 'María González',
      calificacion: 5.0,
      fecha: 'Hace 2 días',
      comentario: 'Excelente salón, muy bien equipado y el servicio fue impecable. Definitivamente lo recomiendo para eventos especiales.',
      avatar: 'MG'
    },
    {
      id: 2,
      cliente: 'Carlos Ruiz',
      calificacion: 4.0,
      fecha: 'Hace 1 semana',
      comentario: 'Muy buen lugar para eventos corporativos. El espacio es amplio y cómodo. Solo mejoraría el sistema de sonido.',
      avatar: 'CR'
    },
    {
      id: 3,
      cliente: 'Ana Martín',
      calificacion: 5.0,
      fecha: 'Hace 2 semanas',
      comentario: 'Perfecto para nuestra boda. El staff fue muy atento y la decoración quedó hermosa. Muy recomendable.',
      avatar: 'AM'
    }
  ];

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
              {esPositivo ? (
                <ArrowUp className="w-4 h-4 text-green-500" />
              ) : (
                <ArrowDown className="w-4 h-4 text-red-500" />
              )}
              <span className={`text-sm font-medium ${esPositivo ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(cambio)}%
              </span>
              <span className="text-sm text-gray-500">{periodo}</span>
            </div>
          </div>
          <div className={`p-3 rounded-full ${
            titulo.includes('Visitas') ? 'bg-blue-100' :
            titulo.includes('Reservas') ? 'bg-green-100' :
            titulo.includes('Conversión') ? 'bg-purple-100' :
            'bg-yellow-100'
          }`}>
            <Icon className={`w-6 h-6 ${
              titulo.includes('Visitas') ? 'text-blue-600' :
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
    const maxValor = Math.max(...reservasPorMes.map(item => item.valor));
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Reservas por Mes</h3>
          <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
            <option>Últimos 6 meses</option>
            <option>Este año</option>
          </select>
        </div>
        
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
      </div>
    );
  };

  const GraficoTiposEventos = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Tipos de Eventos</h3>
      
      <div className="space-y-4">
        {tiposEventos.map((evento, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-4 h-4 rounded-full ${evento.color}`}></div>
              <span className="text-gray-700 font-medium">{evento.tipo}</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${evento.color}`}
                  style={{ width: `${evento.porcentaje}%` }}
                ></div>
              </div>
              <span className="text-sm font-semibold text-gray-900 w-8">{evento.porcentaje}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ResenasRecientes = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Reseñas Recientes</h3>
        <div className="flex items-center space-x-2">
          <Star className="w-5 h-5 text-yellow-500 fill-current" />
          <span className="font-semibold text-gray-900">4.8</span>
          <span className="text-sm text-gray-500">(127 reseñas)</span>
        </div>
      </div>

      <div className="space-y-4">
        {resenasRecientes.map((resena) => (
          <div key={resena.id} className="border-b border-gray-100 pb-4 last:border-b-0">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-700">{resena.avatar}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-gray-900">{resena.cliente}</h4>
                  <span className="text-sm text-gray-500">{resena.fecha}</span>
                </div>
                <div className="flex items-center space-x-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-4 h-4 ${
                        i < resena.calificacion ? 'text-yellow-500 fill-current' : 'text-gray-300'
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
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Estadísticas</h1>
          <p className="text-gray-600">Análisis detallado del rendimiento de tu salón</p>
        </div>
        
        <div className="flex space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span>Filtrar</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
            <RefreshCw className="w-4 h-4" />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Métricas principales */}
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

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GraficoBarras />
        <GraficoTiposEventos />
      </div>

      {/* Reseñas recientes */}
      <ResenasRecientes />

      {/* Estadísticas adicionales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Rendimiento Mensual</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Eventos realizados</span>
              <span className="font-semibold">24</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Horas ocupadas</span>
              <span className="font-semibold">192h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Ocupación promedio</span>
              <span className="font-semibold text-emerald-600">85%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Clientes</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Nuevos clientes</span>
              <span className="font-semibold">18</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Clientes recurrentes</span>
              <span className="font-semibold">6</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Satisfacción</span>
              <span className="font-semibold text-emerald-600">4.8/5</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ingresos</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Este mes</span>
              <span className="font-semibold">$58,800</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Mes anterior</span>
              <span className="font-semibold">$52,400</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Crecimiento</span>
              <span className="font-semibold text-emerald-600">+12.2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Estadisticas;