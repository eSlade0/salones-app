import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Calendar, Clock, CheckCircle, XCircle } from "lucide-react";

export default function Disponibilidad() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [availabilityData, setAvailabilityData] = useState({});

  // Simular datos de disponibilidad (en tu caso vendrían del backend)
  useEffect(() => {
    // Generar disponibilidad aleatoria para el mes actual
    const availability = {};
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(today.getFullYear(), today.getMonth(), day);
      const dateStr = date.toISOString().split('T')[0];
      
      // Solo fechas futuras
      if (date >= today) {
        // Simular disponibilidad: disponible, ocupado, o parcialmente ocupado
        const random = Math.random();
        if (random > 0.7) {
          availability[dateStr] = 'ocupado';
        } else if (random > 0.4) {
          availability[dateStr] = 'disponible';
        } else {
          availability[dateStr] = 'parcial';
        }
      } else {
        availability[dateStr] = 'pasado';
      }
    }
    
    setAvailabilityData(availability);
  }, [currentDate]);

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return firstDay === 0 ? 6 : firstDay - 1; // Ajustar para que lunes sea 0
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('es-ES', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const handleDateClick = (day) => {
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const today = new Date();
    
    // No permitir seleccionar fechas pasadas
    if (clickedDate < today) return;
    
    setSelectedDate(clickedDate);
  };

  const consultarDisponibilidad = () => {
    if (!selectedDate) {
      alert("Por favor selecciona una fecha.");
      return;
    }
    
    const dateStr = selectedDate.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    alert(`Consultando disponibilidad para el ${dateStr}...`);
  };

  const getDateStatus = (day) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    return availabilityData[dateStr] || 'disponible';
  };

  const getDateClasses = (day) => {
    const status = getDateStatus(day);
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const isSelected = selectedDate && 
      date.getTime() === selectedDate.getTime();
    
    let classes = "w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer relative ";
    
    if (isSelected) {
      classes += "ring-2 ring-emerald-500 ring-offset-2 ";
    }
    
    switch (status) {
      case 'disponible':
        classes += isSelected 
          ? "bg-emerald-600 text-white" 
          : "bg-green-100 text-green-800 hover:bg-green-200";
        break;
      case 'parcial':
        classes += isSelected 
          ? "bg-emerald-600 text-white" 
          : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
        break;
      case 'ocupado':
        classes += "bg-red-100 text-red-400 cursor-not-allowed";
        break;
      case 'pasado':
        classes += "bg-gray-100 text-gray-400 cursor-not-allowed";
        break;
      default:
        classes += "hover:bg-gray-100";
    }
    
    return classes;
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    // Días vacíos al inicio
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="w-10 h-10"></div>);
    }

    // Días del mes
    for (let day = 1; day <= daysInMonth; day++) {
      const status = getDateStatus(day);
      const canClick = status !== 'ocupado' && status !== 'pasado';
      
      days.push(
        <div
          key={day}
          className={getDateClasses(day)}
          onClick={() => canClick && handleDateClick(day)}
        >
          {day}
          {/* Indicador de estado */}
          {status === 'parcial' && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full border border-white"></div>
          )}
        </div>
      );
    }

    return days;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'disponible':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'parcial':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'ocupado':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="p-5 border rounded-xl shadow-md bg-white">
      <div className="flex items-center gap-2 mb-3">
        <Calendar className="w-5 h-5 text-emerald-600" />
        <h2 className="text-xl font-semibold">Consultar Disponibilidad</h2>
      </div>
      
      <p className="text-gray-600 text-sm mb-4">
        Elegí la fecha de tu evento y verificá si está disponible.
      </p>

      {/* Header del calendario */}
      <div className="bg-gray-50 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-2 hover:bg-white rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <h3 className="text-lg font-semibold capitalize">
            {formatDate(currentDate)}
          </h3>
          
          <button
            onClick={() => navigateMonth(1)}
            className="p-2 hover:bg-white rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Días de la semana */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(day => (
            <div key={day} className="w-10 h-8 flex items-center justify-center text-xs font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>

        {/* Días del calendario */}
        <div className="grid grid-cols-7 gap-1">
          {renderCalendarDays()}
        </div>
      </div>

      {/* Leyenda */}
      <div className="bg-gray-50 rounded-lg p-3 mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Leyenda:</h4>
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-1">
            {getStatusIcon('disponible')}
            <span>Disponible</span>
          </div>
          <div className="flex items-center gap-1">
            {getStatusIcon('parcial')}
            <span>Parcialmente ocupado</span>
          </div>
          <div className="flex items-center gap-1">
            {getStatusIcon('ocupado')}
            <span>No disponible</span>
          </div>
        </div>
      </div>

      {/* Fecha seleccionada */}
      {selectedDate && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mb-4">
          <p className="text-sm font-medium text-emerald-800">
            Fecha seleccionada: {selectedDate.toLocaleDateString('es-ES', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
          <p className="text-xs text-emerald-600 mt-1">
            Estado: {getDateStatus(selectedDate.getDate()) === 'disponible' ? 'Completamente disponible' : 
                     getDateStatus(selectedDate.getDate()) === 'parcial' ? 'Parcialmente disponible' : 'No disponible'}
          </p>
        </div>
      )}

      {/* Botón de consulta */}
      <button
        onClick={consultarDisponibilidad}
        disabled={!selectedDate}
        className={`w-full px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
          selectedDate 
            ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg hover:shadow-xl' 
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        {selectedDate ? 'Consultar Disponibilidad' : 'Selecciona una fecha'}
      </button>
    </div>
  );
}