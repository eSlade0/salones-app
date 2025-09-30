export default function SelectorHorario({ 
  disponibilidad, 
  loading, 
  onTimeSelect, 
  selectedTime, 
  precioBase = 0,
  error // Agregar error como prop
}) {
  
  // Debug: mostrar datos recibidos
  console.log('🔍 SelectorHorario props:', {
    disponibilidad,
    loading,
    precioBase,
    hasDisponibilidad: !!disponibilidad
  });
  
  // Generar slots de tiempo personalizados
  const generateTimeSlots = () => {
    const slots = [];
    const horariosOcupados = disponibilidad?.horariosOcupados || [];
    
    // Generar horarios de 8:00 a 22:00 (última entrada a las 22:00)
    for (let hora = 8; hora <= 22; hora++) {
      const inicio = `${hora.toString().padStart(2, '0')}:00`;
      const fin = `${(hora + 1).toString().padStart(2, '0')}:00`;
      
      // Verificar si el horario está ocupado
      const ocupado = horariosOcupados.some(reserva => {
        const inicioReserva = reserva.hora_inicio;
        const finReserva = reserva.hora_fin;
        return (inicio < finReserva && fin > inicioReserva);
      });
      
      // También generar slots de 2 horas si no están ocupados
      if (hora <= 21) {
        const fin2h = `${(hora + 2).toString().padStart(2, '0')}:00`;
        const ocupado2h = horariosOcupados.some(reserva => {
          const inicioReserva = reserva.hora_inicio;
          const finReserva = reserva.hora_fin;
          return (inicio < finReserva && fin2h > inicioReserva);
        });
        
        if (!ocupado2h) {
          slots.push({
            inicio,
            fin: fin2h,
            duration: 2,
            disponible: true,
            precio: precioBase * 2
          });
        }
      }
      
      // Agregar slot de 1 hora
      slots.push({
        inicio,
        fin,
        duration: 1,
        disponible: !ocupado,
        precio: precioBase
      });
    }
    
    // Ordenar por hora de inicio y duración
    return slots.sort((a, b) => {
      if (a.inicio === b.inicio) {
        return a.duration - b.duration;
      }
      return a.inicio.localeCompare(b.inicio);
    });
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando disponibilidad...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="text-center py-8">
        <div className="mb-4">
          <svg className="mx-auto h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Error al cargar disponibilidad
        </h3>
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
        >
          Reintentar
        </button>
      </div>
    );
  }
  
  if (!disponibilidad) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No se pudo cargar la disponibilidad</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
        >
          Reintentar
        </button>
      </div>
    );
  }
  
  const timeSlots = generateTimeSlots();
  const slotsDisponibles = timeSlots.filter(slot => slot.disponible);
  
  if (slotsDisponibles.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="mb-4">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No hay horarios disponibles
        </h3>
        <p className="text-gray-600">
          Todos los horarios están ocupados para esta fecha. 
          Intenta seleccionar otra fecha.
        </p>
      </div>
    );
  }
  
  // Agrupar por duración para mejor presentación
  const slotsPor1Hora = slotsDisponibles.filter(slot => slot.duration === 1);
  const slotsPor2Horas = slotsDisponibles.filter(slot => slot.duration === 2);
  
  const handleSlotClick = (slot) => {
    onTimeSelect(slot);
  };
  
  const SlotButton = ({ slot }) => {
    const isSelected = selectedTime && 
      selectedTime.inicio === slot.inicio && 
      selectedTime.fin === slot.fin;
    
    return (
      <button
        onClick={() => handleSlotClick(slot)}
        className={`
          p-3 rounded-lg border text-left transition-all
          ${isSelected 
            ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
            : 'border-gray-200 hover:border-emerald-300 hover:bg-emerald-50'
          }
        `}
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="font-medium text-sm">
              {slot.inicio} - {slot.fin}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {slot.duration} hora{slot.duration > 1 ? 's' : ''}
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-emerald-600">
              ${slot.precio}
            </p>
          </div>
        </div>
      </button>
    );
  };
  
  return (
    <div className="space-y-6">
      {/* Información de la fecha */}
      <div className="bg-blue-50 rounded-lg p-4">
        <p className="text-blue-800 text-sm">
          <strong>Fecha seleccionada:</strong> {new Date(disponibilidad.fecha).toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </p>
      </div>
      
      {/* Slots de 1 hora */}
      {slotsPor1Hora.length > 0 && (
        <div>
          <h4 className="text-md font-medium text-gray-800 mb-3">
            Reservas de 1 hora
          </h4>
          <div className="grid grid-cols-2 gap-3">
            {slotsPor1Hora.map((slot, index) => (
              <SlotButton key={`1h-${index}`} slot={slot} />
            ))}
          </div>
        </div>
      )}
      
      {/* Slots de 2 horas */}
      {slotsPor2Horas.length > 0 && (
        <div>
          <h4 className="text-md font-medium text-gray-800 mb-3">
            Reservas de 2 horas <span className="text-sm text-gray-600">(Mejor precio)</span>
          </h4>
          <div className="grid grid-cols-1 gap-3">
            {slotsPor2Horas.map((slot, index) => (
              <SlotButton key={`2h-${index}`} slot={slot} />
            ))}
          </div>
        </div>
      )}
      
      {/* Información adicional */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <svg className="w-5 h-5 text-blue-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-sm text-gray-600">
            <p><strong>Precio base:</strong> ${precioBase} por hora</p>
            <p className="mt-1">Los precios mostrados son el total por la duración seleccionada.</p>
          </div>
        </div>
      </div>
    </div>
  );
};