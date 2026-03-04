import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { reservasApi } from '../api/reservasApi';
import { CheckCircle, CreditCard, Calendar, Clock, MapPin, Lock } from 'lucide-react';

export default function PagoFicticio() {
    const { reservaId } = useParams();
    const navigate = useNavigate();
    const [reserva, setReserva] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchReserva = async () => {
            try {
                const response = await reservasApi.getReservaById(reservaId);
                setReserva(response);
            } catch (err) {
                setError('No se pudo cargar la información de la reserva');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchReserva();
    }, [reservaId]);

    const handlePagar = async () => {
        setProcessing(true);
        setError('');

        try {
            // Simular delay de procesamiento
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Procesar pago ficticio
            await reservasApi.procesarPagoFicticio(reservaId);

            setSuccess(true);

            // Redirigir después de 3 segundos
            setTimeout(() => {
                navigate('/perfil?tab=reservations');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Error al procesar el pago');
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Cargando información...</p>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                    <div className="mx-auto w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
                        <CheckCircle className="w-12 h-12 text-emerald-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        ¡Pago Exitoso!
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Tu reserva ha sido confirmada. Recibirás un email con los detalles.
                    </p>
                    <p className="text-sm text-gray-500">
                        Redirigiendo a tus reservas...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 py-12 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 p-6 text-white">
                        <h1 className="text-2xl font-bold mb-2">Confirmar Pago</h1>
                        <p className="text-emerald-100">Complete su pago de forma segura para confirmar la reserva</p>
                    </div>

                    {/* Body */}
                    <div className="p-6">
                        {error && (
                            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                                <p className="text-red-800 text-sm">{error}</p>
                            </div>
                        )}

                        {/* Detalles de la Reserva */}
                        {reserva && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-4">Detalles de la Reserva</h3>

                                    <div className="space-y-3">
                                        <div className="flex items-start gap-3">
                                            <MapPin className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="font-medium text-gray-900">{reserva.salon_nombre}</p>
                                                <p className="text-sm text-gray-600">Salón de eventos</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Calendar className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {new Date(reserva.fecha_evento).toLocaleDateString('es-AR', {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric',
                                                    })}
                                                </p>
                                                <p className="text-sm text-gray-600">Fecha del evento</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Clock className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {reserva.hora_inicio} - {reserva.hora_fin}
                                                </p>
                                                <p className="text-sm text-gray-600">Horario</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Total */}
                                <div className="border-t border-gray-200 pt-4">
                                    <div className="flex justify-between items-center mb-6">
                                        <span className="text-lg font-semibold text-gray-900">Total a pagar</span>
                                        <span className="text-2xl font-bold text-emerald-600">
                                            ${parseFloat(reserva.precio_total).toLocaleString('es-AR')}
                                        </span>
                                    </div>
                                </div>

                                {/* Payment Info */}
                                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                                    <div className="flex gap-3">
                                        <Lock className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="font-medium text-emerald-900 text-sm">
                                                Pago Seguro
                                            </p>
                                            <p className="text-xs text-emerald-700 mt-1">
                                                Tu pago se procesará de forma segura. Al confirmar la transacción, aceptas los términos y condiciones de la reserva.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-4 pt-4">
                                    <button
                                        onClick={() => navigate('/perfil?tab=reservations')}
                                        disabled={processing}
                                        className="flex-1 py-3 px-6 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={handlePagar}
                                        disabled={processing}
                                        className="flex-1 py-3 px-6 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {processing ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                <span>Procesando pago...</span>
                                            </>
                                        ) : (
                                            <>
                                                <CreditCard className="w-5 h-5" />
                                                <span>Confirmar Pago</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
