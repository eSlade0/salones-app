import React from 'react';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  DollarSign, 
  TrendingUp,
  AlertCircle
} from 'lucide-react';

const ReservasStatsCards = ({ estadisticas, loading = false }) => {
  const stats = [
    {
      title: 'Total Reservas',
      value: estadisticas.totalReservas,
      icon: Calendar,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      title: 'Pendientes',
      value: estadisticas.pendientes,
      icon: Clock,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700'
    },
    {
      title: 'Confirmadas',
      value: estadisticas.confirmadas,
      icon: CheckCircle,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      title: 'Canceladas',
      value: estadisticas.canceladas,
      icon: XCircle,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700'
    },
    {
      title: 'Ingresos Totales',
      value: `$${estadisticas.ingresosTotales.toLocaleString('es-AR')}`,
      icon: DollarSign,
      color: 'bg-emerald-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700'
    },
    {
      title: 'Ingresos Este Mes',
      value: `$${estadisticas.ingresosMesActual.toLocaleString('es-AR')}`,
      icon: TrendingUp,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array(6).fill(0).map((_, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div className="animate-pulse">
                <div className="w-8 h-8 bg-gray-200 rounded-lg mb-3"></div>
                <div className="w-20 h-4 bg-gray-200 rounded mb-2"></div>
                <div className="w-16 h-6 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {stats.map((stat, index) => {
        const IconComponent = stat.icon;
        
        return (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stat.value}
                </p>
              </div>
              
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <IconComponent className={`w-6 h-6 ${stat.textColor}`} />
              </div>
            </div>

            {/* Indicador adicional para pendientes */}
            {stat.title === 'Pendientes' && stat.value > 0 && (
              <div className="mt-3 flex items-center text-sm text-yellow-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                <span>Requieren atención</span>
              </div>
            )}

            {/* Indicador de progreso para confirmadas vs total */}
            {stat.title === 'Confirmadas' && estadisticas.totalReservas > 0 && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Tasa de confirmación</span>
                  <span>{Math.round((stat.value / estadisticas.totalReservas) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`${stat.color} h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${(stat.value / estadisticas.totalReservas) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ReservasStatsCards;