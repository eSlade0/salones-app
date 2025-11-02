import React from 'react';
import { 
  Users, Building2, DollarSign, TrendingUp, 
  Calendar, CheckCircle, Clock
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const EstadisticasAdmin = () => {
  const cards = [
    { 
      label: "Usuarios Totales", 
      valor: "1,247", 
      cambio: "+12%",
      icon: Users, 
      color: "bg-purple-500",
      tendencia: "up"
    },
    { 
      label: "Salones Activos", 
      valor: "243", 
      cambio: "+8%",
      icon: Building2, 
      color: "bg-blue-500",
      tendencia: "up"
    },
    { 
      label: "Ingresos Mensuales", 
      valor: "$285k", 
      cambio: "+15%",
      icon: DollarSign, 
      color: "bg-green-500",
      tendencia: "up"
    },
    { 
      label: "Reservas del Mes", 
      valor: "189", 
      cambio: "+23%",
      icon: Calendar, 
      color: "bg-orange-500",
      tendencia: "up"
    },
    { 
      label: "Tasa de Ocupación", 
      valor: "78%", 
      cambio: "+5%",
      icon: CheckCircle, 
      color: "bg-teal-500",
      tendencia: "up"
    },
    { 
      label: "Tiempo Promedio", 
      valor: "4.2h", 
      cambio: "-2%",
      icon: Clock, 
      color: "bg-indigo-500",
      tendencia: "down"
    },
  ];

  const datosLinea = [
    { mes: 'May', ingresos: 180, reservas: 120 },
    { mes: 'Jun', ingresos: 195, reservas: 135 },
    { mes: 'Jul', ingresos: 210, reservas: 150 },
    { mes: 'Ago', ingresos: 240, reservas: 165 },
    { mes: 'Sep', ingresos: 265, reservas: 178 },
    { mes: 'Oct', ingresos: 285, reservas: 189 },
  ];

  const datosSalones = [
    { nombre: 'Espacio Elegante', reservas: 45 },
    { nombre: 'Villa Festiva', reservas: 38 },
    { nombre: 'Salón Imperial', reservas: 32 },
    { nombre: 'Quinta Los Álamos', reservas: 28 },
    { nombre: 'Paradise', reservas: 22 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Estadísticas</h1>
        <select className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500">
          <option>Últimos 30 días</option>
          <option>Últimos 3 meses</option>
          <option>Últimos 6 meses</option>
          <option>Este año</option>
        </select>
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
                  <span className="text-xs text-gray-500">vs mes anterior</span>
                </div>
              </div>
              <div className={`${c.color} p-4 rounded-full text-white`}>
                <c.icon className="w-8 h-8" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Gráficos */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tendencia de Ingresos y Reservas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={datosLinea}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mes" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="ingresos" 
                stroke="#10b981" 
                strokeWidth={3}
                name="Ingresos (k)"
                dot={{ fill: '#10b981', r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="reservas" 
                stroke="#3b82f6" 
                strokeWidth={3}
                name="Reservas"
                dot={{ fill: '#3b82f6', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top 5 Salones Más Reservados</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={datosSalones}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="nombre" 
                stroke="#6b7280" 
                style={{ fontSize: '11px' }}
                angle={-15}
                textAnchor="end"
                height={80}
              />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Bar 
                dataKey="reservas" 
                fill="#10b981" 
                radius={[8, 8, 0, 0]}
                name="Reservas"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Resumen adicional */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
          <h3 className="text-sm font-medium text-green-800 mb-2">Crecimiento Anual</h3>
          <p className="text-3xl font-bold text-green-900 mb-1">+42%</p>
          <p className="text-sm text-green-700">Comparado con 2024</p>
        </div>
        
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
          <h3 className="text-sm font-medium text-blue-800 mb-2">Satisfacción Cliente</h3>
          <p className="text-3xl font-bold text-blue-900 mb-1">4.8/5.0</p>
          <p className="text-sm text-blue-700">Basado en 1,247 reseñas</p>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
          <h3 className="text-sm font-medium text-purple-800 mb-2">Ticket Promedio</h3>
          <p className="text-3xl font-bold text-purple-900 mb-1">$28,500</p>
          <p className="text-sm text-purple-700">Por reserva</p>
        </div>
      </div>
    </div>
  );
};

export default EstadisticasAdmin;