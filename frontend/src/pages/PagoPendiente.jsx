import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, Home, FileText, AlertCircle } from 'lucide-react';

const PagoPendiente = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reservaId = searchParams.get('reserva');

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4">
            <Clock className="w-12 h-12 text-yellow-600 animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Pago Pendiente
          </h1>
          <p className="text-yellow-100">
            Tu pago está siendo procesado
          </p>
        </div>

        <div className="p-8">
          {/* Mensaje principal */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-800">
                Tu pago está en proceso de verificación. Esto puede tardar unos minutos.
              </p>
            </div>
          </div>

          {/* Detalles */}
          {reservaId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Número de reserva:</span>
                <span className="font-semibold text-gray-800">#{reservaId}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Estado del pago:</span>
                <span className="text-yellow-600 font-semibold">⏳ En Proceso</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Fecha:</span>
                <span className="font-semibold text-gray-800">
                  {new Date().toLocaleDateString('es-AR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
          )}

          {/* Información */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-900 text-sm mb-2">ℹ️ ¿Qué significa esto?</h3>
            <ul className="text-sm text-blue-800 space-y-2">
              <li>• Tu pago está siendo verificado por Mercado Pago</li>
              <li>• Recibirás un email cuando se confirme</li>
              <li>• Puede tardar hasta 48 horas hábiles</li>
              <li>• No necesitas hacer nada más</li>
            </ul>
          </div>

          {/* Métodos que pueden estar pendientes */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-xs text-gray-600 text-center">
              <strong>Métodos que pueden estar pendientes:</strong>
              <br />
              Transferencias bancarias, pagos en efectivo, o verificaciones de seguridad
            </p>
          </div>

          {/* Botones */}
          <div className="space-y-3">
            <button
              onClick={() => navigate('/profile')}
              className="w-full flex items-center justify-center gap-2 bg-yellow-600 text-white py-3 rounded-lg hover:bg-yellow-700 transition-colors font-semibold shadow-md hover:shadow-lg"
            >
              <FileText className="w-5 h-5" />
              <span>Ver Estado en Mi Perfil</span>
            </button>
            
            <button
              onClick={() => navigate('/')}
              className="w-full flex items-center justify-center gap-2 border-2 border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
            >
              <Home className="w-5 h-5" />
              <span>Volver al Inicio</span>
            </button>
          </div>

          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600 text-center mb-2">
              📧 Te notificaremos por email cuando el pago sea confirmado
            </p>
            <p className="text-xs text-gray-500 text-center">
              Puedes revisar el estado en cualquier momento desde tu perfil
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PagoPendiente;