import { useState, useMemo, useEffect } from 'react';
import { useFechasOcupadas } from '../../hooks/useReservas';

export default function CalendarioReserva({ onDateSelect, selectedDate, salonId }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const { fechasOcupadas, fetchFechasOcupadas } = useFechasOcupadas(salonId);

  // Cargar fechas ocupadas cuando cambie el mes
  useEffect(() => {
    if (!salonId) return;

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // Primer y último día del mes
    const firstDay = new Date(year, month, 1).toISOString().split('T')[0];
    const lastDay = new Date(year, month + 1, 0).toISOString().split('T')[0];
    
    fetchFechasOcupadas(firstDay, lastDay);
  }, [currentMonth, salonId, fetchFechasOcupadas]);

  // Obtener días del mes
  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    
    // Comenzar desde el lunes de la semana que contiene el primer día
    const dayOfWeek = firstDay.getDay();
    const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    startDate.setDate(firstDay.getDate() - mondayOffset);
    
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Convertir fechasOcupadas a un Set para búsqueda rápida
    const ocupadasSet = new Set(
      fechasOcupadas.map(fecha => {
        // Normalizar la fecha
        const d = new Date(fecha);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString().split('T')[0];
      })
    );
    
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const isCurrentMonth = date.getMonth() === month;
      const isPast = date < today;
      const isToday = date.toDateString() === today.toDateString();
      const isSelected = selectedDate && date.toDateString() === new Date(selectedDate).toDateString();
      
      // Verificar si está ocupada
      const dateStr = date.toISOString().split('T')[0];
      const isOcupada = ocupadasSet.has(dateStr);
      
      days.push({
        date,
        day: date.getDate(),
        isCurrentMonth,
        isPast,
        isToday,
        isSelected,
        isOcupada,
        isSelectable: !isPast && isCurrentMonth && !isOcupada
      });
    }
    
    return days;
  }, [currentMonth, selectedDate, fechasOcupadas]);

  // Navegar meses
  const navigateMonth = (direction) => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      newMonth.setMonth(prev.getMonth() + direction);
      return newMonth;
    });
  };

  // Seleccionar fecha
  const handleDateClick = (dayInfo) => {
    if (dayInfo.isSelectable) {
      const dateString = dayInfo.date.toISOString().split('T')[0];
      onDateSelect(dateString);
    }
  };

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  const currentMonthName = monthNames[currentMonth.getMonth()];
  const currentYear = currentMonth.getFullYear();
  const today = new Date();
  
  // No permitir navegar a meses pasados
  const canGoPrevious = currentMonth.getMonth() > today.getMonth() || currentMonth.getFullYear() > today.getFullYear();

  return (
    <div className="bg-white">
      {/* Header del calendario */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigateMonth(-1)}
          disabled={!canGoPrevious}
          className={`p-2 rounded-lg ${
            canGoPrevious 
              ? 'text-gray-600 hover:bg-gray-100' 
              : 'text-gray-300 cursor-not-allowed'
          }`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <h3 className="text-lg font-semibold text-gray-800">
          {currentMonthName} {currentYear}
        </h3>
        
        <button
          onClick={() => navigateMonth(1)}
          className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Días de la semana */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Días del mes */}
      <div className="grid grid-cols-7 gap-1">
        {daysInMonth.map((dayInfo, index) => (
          <button
            key={index}
            onClick={() => handleDateClick(dayInfo)}
            disabled={!dayInfo.isSelectable}
            className={`
              relative h-10 text-sm font-medium rounded-lg transition-colors
              ${!dayInfo.isCurrentMonth 
                ? 'text-gray-300 cursor-default' 
                : dayInfo.isOcupada
                  ? 'text-gray-400 bg-red-50 cursor-not-allowed'
                  : dayInfo.isPast 
                    ? 'text-gray-400 cursor-not-allowed' 
                    : dayInfo.isSelected
                      ? 'bg-emerald-600 text-white'
                      : dayInfo.isToday
                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                        : 'text-gray-700 hover:bg-gray-100'
              }
            `}
          >
            {dayInfo.day}
            
            {/* Indicador de hoy */}
            {dayInfo.isToday && !dayInfo.isSelected && !dayInfo.isOcupada && (
              <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-emerald-600 rounded-full"></div>
            )}
            
            {/* Indicador de ocupado */}
            {dayInfo.isOcupada && dayInfo.isCurrentMonth && (
              <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full"></div>
            )}
          </button>
        ))}
      </div>

      {/* Leyenda */}
      <div className="flex items-center justify-center flex-wrap gap-4 mt-4 text-xs text-gray-600">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-emerald-100 rounded"></div>
          <span>Hoy</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-emerald-600 rounded"></div>
          <span>Seleccionado</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-red-50 border border-red-200 rounded"></div>
          <span>Ocupado</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-gray-200 rounded"></div>
          <span>No disponible</span>
        </div>
      </div>
    </div>
  );
}