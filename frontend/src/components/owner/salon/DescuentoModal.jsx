import React, { useState, useEffect } from 'react';
import { X, Percent, Tag, Eye, Loader2 } from 'lucide-react';

const DescuentoModal = ({ isOpen, onClose, salon, onSave }) => {
    const [activo, setActivo] = useState(false);
    const [porcentaje, setPorcentaje] = useState(10);
    const [motivo, setMotivo] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    // Inicializar con datos del salón
    useEffect(() => {
        if (salon) {
            setActivo(salon.descuento_activo || false);
            setPorcentaje(salon.descuento_porcentaje || 10);
            setMotivo(salon.descuento_motivo || '');
        }
    }, [salon]);

    if (!isOpen) return null;

    const precioOriginal = parseFloat(salon?.precio_base || 0);
    const precioConDescuento = activo
        ? precioOriginal - (precioOriginal * porcentaje / 100)
        : precioOriginal;
    const ahorro = precioOriginal - precioConDescuento;

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        try {
            await onSave({
                descuento_porcentaje: activo ? porcentaje : 0,
                descuento_motivo: activo ? motivo : '',
                descuento_activo: activo
            });
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const motivosSugeridos = [
        'Temporada baja',
        'Inauguración',
        'Fiestas de fin de año',
        'Promoción especial',
        'Día del amigo',
        'San Valentín'
    ];

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-100 rounded-xl">
                            <Percent className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Gestionar Descuento</h2>
                            <p className="text-sm text-gray-500">{salon?.nombre}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Toggle activar/desactivar */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div>
                            <p className="font-semibold text-gray-900">Activar descuento</p>
                            <p className="text-sm text-gray-500">Los clientes verán el precio con descuento</p>
                        </div>
                        <button
                            onClick={() => setActivo(!activo)}
                            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 focus:outline-none ${activo ? 'bg-orange-500' : 'bg-gray-300'
                                }`}
                        >
                            <span
                                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${activo ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>

                    {activo && (
                        <>
                            {/* Porcentaje */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Porcentaje de descuento
                                </label>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="range"
                                        min="1"
                                        max="70"
                                        value={porcentaje}
                                        onChange={(e) => setPorcentaje(parseInt(e.target.value))}
                                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                                    />
                                    <div className="flex items-center bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 min-w-[80px]">
                                        <input
                                            type="number"
                                            min="1"
                                            max="99"
                                            value={porcentaje}
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value);
                                                if (!isNaN(val) && val >= 1 && val <= 99) {
                                                    setPorcentaje(val);
                                                }
                                            }}
                                            className="w-10 text-center font-bold text-orange-700 bg-transparent outline-none text-lg"
                                        />
                                        <span className="text-orange-500 font-bold">%</span>
                                    </div>
                                </div>
                            </div>

                            {/* Motivo */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Motivo del descuento <span className="text-gray-400 font-normal">(opcional)</span>
                                </label>
                                <input
                                    type="text"
                                    value={motivo}
                                    onChange={(e) => setMotivo(e.target.value)}
                                    placeholder="Ej: Temporada baja, Inauguración..."
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                                    maxLength={255}
                                />
                                {/* Sugerencias rápidas */}
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {motivosSugeridos.map((sug) => (
                                        <button
                                            key={sug}
                                            type="button"
                                            onClick={() => setMotivo(sug)}
                                            className={`text-xs px-3 py-1 rounded-full border transition-all ${motivo === sug
                                                    ? 'bg-orange-100 border-orange-300 text-orange-700'
                                                    : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300 hover:text-orange-600'
                                                }`}
                                        >
                                            {sug}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Preview */}
                            <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-5 border border-orange-100">
                                <div className="flex items-center gap-2 mb-3">
                                    <Eye className="w-4 h-4 text-orange-500" />
                                    <span className="text-sm font-semibold text-orange-700">Vista previa para clientes</span>
                                </div>
                                <div className="flex items-end gap-3">
                                    <div>
                                        <span className="text-sm text-gray-400 line-through">
                                            ${precioOriginal.toLocaleString('es-AR')}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-3xl font-bold text-orange-600">
                                            ${precioConDescuento.toLocaleString('es-AR', { maximumFractionDigits: 0 })}
                                        </span>
                                    </div>
                                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                        -{porcentaje}%
                                    </span>
                                </div>
                                {ahorro > 0 && (
                                    <p className="text-sm text-emerald-600 font-medium mt-2">
                                        Ahorro de ${ahorro.toLocaleString('es-AR', { maximumFractionDigits: 0 })} por evento
                                    </p>
                                )}
                                {motivo && (
                                    <div className="flex items-center gap-1.5 mt-2">
                                        <Tag className="w-3 h-3 text-orange-400" />
                                        <span className="text-xs text-orange-600">{motivo}</span>
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-200">
                            {error}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-5 py-2.5 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {saving ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Guardando...
                            </>
                        ) : (
                            'Guardar Descuento'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DescuentoModal;
