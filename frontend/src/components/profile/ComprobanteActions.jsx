import { useState } from 'react';
import { FileText, Mail, Download, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { descargarComprobantePDF, reenviarComprobante } from '../../api/reservasApi';

/**
 * Componente para gestionar el comprobante de una reserva
 * Muestra botones para descargar y re-enviar el comprobante PDF
 */
const ComprobanteActions = ({ reserva, className = '' }) => {
  const [descargando, setDescargando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  // Estados que permiten descargar comprobante
  const estadosPermitidos = ['confirmada', 'pagada', 'completada'];
  const puedeDescargar = estadosPermitidos.includes(reserva.estado);

  // Función para descargar el PDF
  const handleDescargar = async () => {
    if (!puedeDescargar) {
      setMensaje({
        tipo: 'error',
        texto: 'El comprobante solo está disponible para reservas confirmadas'
      });
      setTimeout(() => setMensaje(null), 5000);
      return;
    }

    setDescargando(true);
    setMensaje(null);

    try {
      await descargarComprobantePDF(reserva.id);
      
      setMensaje({
        tipo: 'success',
        texto: '✅ Comprobante descargado exitosamente'
      });
      
      setTimeout(() => setMensaje(null), 5000);
    } catch (error) {
      setMensaje({
        tipo: 'error',
        texto: `❌ ${error.message || 'Error al descargar. Intenta nuevamente'}`
      });
      setTimeout(() => setMensaje(null), 5000);
    } finally {
      setDescargando(false);
    }
  };

  // Función para re-enviar por email
  const handleReenviar = async () => {
    if (!puedeDescargar) {
      setMensaje({
        tipo: 'error',
        texto: 'El comprobante solo está disponible para reservas confirmadas'
      });
      setTimeout(() => setMensaje(null), 5000);
      return;
    }

    setEnviando(true);
    setMensaje(null);

    try {
      const result = await reenviarComprobante(reserva.id);
      
      setMensaje({
        tipo: 'success',
        texto: `✅ ${result.message || 'Comprobante enviado a tu email'}`
      });
      
      setTimeout(() => setMensaje(null), 5000);
    } catch (error) {
      setMensaje({
        tipo: 'error',
        texto: `❌ ${error.message || 'Error al enviar. Intenta nuevamente'}`
      });
      setTimeout(() => setMensaje(null), 5000);
    } finally {
      setEnviando(false);
    }
  };

  // Mapeo de colores según estado
  const estadoColors = {
    'confirmada': 'bg-green-100 text-green-700',
    'pagada': 'bg-blue-100 text-blue-700',
    'completada': 'bg-purple-100 text-purple-700',
    'pendiente': 'bg-yellow-100 text-yellow-700',
    'cancelada': 'bg-red-100 text-red-700'
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Header con información básica */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-emerald-600" />
            <div>
              <h3 className="text-lg font-bold text-gray-800">Comprobante de Reserva</h3>
              <p className="text-sm text-gray-500">
                Código: <span className="font-semibold text-emerald-600">
                  {reserva.codigo_reserva || `RES-${reserva.id}`}
                </span>
              </p>
            </div>
          </div>
          
          {/* Badge de estado */}
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            estadoColors[reserva.estado] || 'bg-gray-100 text-gray-700'
          }`}>
            {reserva.estado?.toUpperCase()}
          </span>
        </div>

        {/* Información de la reserva */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 text-sm">
          <div>
            <span className="text-gray-600">Salón:</span>
            <span className="font-semibold ml-2">{reserva.salon_nombre}</span>
          </div>
          <div>
            <span className="text-gray-600">Fecha:</span>
            <span className="font-semibold ml-2">
              {new Date(reserva.fecha_evento + 'T00:00:00').toLocaleDateString('es-AR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })}
            </span>
          </div>
        </div>

        {/* Mensaje de estado */}
        {mensaje && (
          <div className={`mb-4 p-3 rounded-lg flex items-start gap-2 ${
            mensaje.tipo === 'success' 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-red-50 border border-red-200'
          }`}>
            {mensaje.tipo === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            )}
            <span className={`text-sm ${
              mensaje.tipo === 'success' ? 'text-green-800' : 'text-red-800'
            }`}>
              {mensaje.texto}
            </span>
          </div>
        )}

        {/* Botones de acción */}
        {puedeDescargar ? (
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Botón Descargar */}
            <button
              onClick={handleDescargar}
              disabled={descargando}
              className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 
                       disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold 
                       py-2.5 px-4 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
            >
              {descargando ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Descargando...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>Descargar PDF</span>
                </>
              )}
            </button>

            {/* Botón Re-enviar */}
            <button
              onClick={handleReenviar}
              disabled={enviando}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 
                       disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold 
                       py-2.5 px-4 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
            >
              {enviando ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Enviando...</span>
                </>
              ) : (
                <>
                  <Mail className="w-5 h-5" />
                  <span>Enviar por Email</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800 text-sm flex items-start gap-2">
              <span className="text-lg">⚠️</span>
              <span>
                El comprobante estará disponible una vez que tu reserva sea confirmada por el propietario.
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Información adicional */}
      {puedeDescargar && (
        <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
          <p className="mb-2">
            <strong className="text-gray-800">💡 Tip:</strong> Guarda tu comprobante para presentarlo el día del evento.
          </p>
          <p className="text-xs text-gray-500">
            El comprobante incluye todos los detalles de tu reserva: código, fecha, horario, 
            precio y datos de contacto.
          </p>
        </div>
      )}
    </div>
  );
};

export default ComprobanteActions;