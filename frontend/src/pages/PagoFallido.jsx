import { useNavigate, useSearchParams } from 'react-router-dom';
import { XCircle, Home, RefreshCw, HelpCircle } from 'lucide-react';

const PagoFallido = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reservaId = searchParams.get('reserva');

  const handleReintentar = () => {
    // Redirigir al perfil donde puede reintentar el pago
    navigate('/profile');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4">
            <XCircle className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Pago No Completado
          </h1>
          <p className="text-red-100">
            Hubo un problema al procesar tu pago
          </p>
        </div>

        <div className="p-8">
          {/* Mensaje principal */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-red-800 text-center">
              ❌ No se pudo completar el pago. Tu reserva sigue activa pero necesita pago para confirmarse.
            </p>
          </div>

          {/* Detalles */}
          {reservaId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Número de reserva:</span>
                <span className="font-semibold text-gray-800">#{reservaId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Estado:</span>
                <span className="text-orange-600 font-semibold">⏳ Pendiente de Pago</span>
              </div>
            </div>
          )}

          {/* Posibles causas */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-yellow-900 text-sm mb-2 flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Posibles causas:
            </h3>
            <ul className="text-sm text-yellow-800 space-y-1 ml-4 list-disc">
              <li>Fondos insuficientes</li>
              <li>Datos de tarjeta incorrectos</li>
              <li>Pago cancelado manualmente</li>
              <li>Error de conexión</li>
            </ul>
          </div>

          {/* Botones */}
          <div className="space-y-3">
            <button
              onClick={handleReintentar}
              className="w-full flex items-center justify-center gap-2 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors font-semibold shadow-md hover:shadow-lg"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Reintentar Pago</span>
            </button>
            
            <button
              onClick={() => navigate('/')}
              className="w-full flex items-center justify-center gap-2 border-2 border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
            >
              <Home className="w-5 h-5" />
              <span>Volver al Inicio</span>
            </button>
          </div>

          {/* Info adicional */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600 text-center mb-2">
              💡 <strong>Tip:</strong> Verifica tus datos bancarios antes de reintentar
            </p>
            <p className="text-xs text-gray-500 text-center">
              Tu reserva se mantendrá activa. Puedes completar el pago desde tu perfil.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PagoFallido;