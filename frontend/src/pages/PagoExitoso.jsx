import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Home, FileText, Loader2 } from 'lucide-react';

const PagoExitoso = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reservaId = searchParams.get('reserva');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular verificación del pago
    setTimeout(() => {
      setLoading(false);
    }, 1500);
  }, [reservaId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
          <div className="flex flex-col items-center">
            <Loader2 className="w-16 h-16 text-emerald-600 animate-spin mb-4" />
            <p className="text-gray-600 text-center">Verificando tu pago...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden">
        {/* Header con animación */}
        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4 animate-bounce">
            <CheckCircle className="w-12 h-12 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            ¡Pago Exitoso!
          </h1>
          <p className="text-emerald-100">
            Tu pago ha sido procesado correctamente
          </p>
        </div>

        <div className="p-8">
          {/* Info */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-emerald-800 text-center">
              ✅ Recibirás un email de confirmación con los detalles de tu reserva y el comprobante en PDF
            </p>
          </div>

          {/* Detalles */}
          <div className="space-y-3 mb-6 bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Número de reserva:</span>
              <span className="font-semibold text-gray-800">#{reservaId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Estado:</span>
              <span className="text-emerald-600 font-semibold">✓ Pagada</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Fecha:</span>
              <span className="font-semibold text-gray-800">
                {new Date().toLocaleDateString('es-AR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
            </div>
          </div>

          {/* Próximos pasos */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-900 text-sm mb-2">📋 Próximos pasos:</h3>
            <ol className="text-sm text-blue-800 space-y-1 ml-4 list-decimal">
              <li>Revisa tu email para ver el comprobante</li>
              <li>El propietario revisará tu reserva</li>
              <li>Recibirás confirmación final</li>
              <li>¡Disfruta tu evento!</li>
            </ol>
          </div>

          {/* Botones */}
          <div className="space-y-3">
            <button
              onClick={() => navigate('/profile')}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors font-semibold shadow-md hover:shadow-lg"
            >
              <FileText className="w-5 h-5" />
              <span>Ver Mis Reservas</span>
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
          <div className="mt-6 pt-6 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-500">
              Si tienes alguna duda, contáctanos o revisa tu panel de usuario
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PagoExitoso;