import { Trash2, EyeOff } from 'lucide-react';

export default function ModalEliminarFAQ({ faq, onClose, onDesactivar, onEliminar }) {
    if (!faq) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-lg w-full p-6">
                <div className="flex items-start gap-3 mb-4">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Trash2 className="w-6 h-6 text-red-600" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            ¿Eliminar esta FAQ?
                        </h3>
                        <p className="text-sm text-gray-600">
                            <strong>Pregunta:</strong> {faq.titulo}
                        </p>
                    </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <p className="text-sm text-gray-700 mb-3">
                        <strong>Elige una opción:</strong>
                    </p>
                    <div className="space-y-2">
                        <div className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-1.5 flex-shrink-0"></div>
                            <p className="text-sm text-gray-600">
                                <strong>Desactivar:</strong> La FAQ se ocultará pero podrás reactivarla después
                            </p>
                        </div>
                        <div className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5 flex-shrink-0"></div>
                            <p className="text-sm text-gray-600">
                                <strong>Eliminar permanentemente:</strong> Se borrará completamente de la base de datos
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={() => onDesactivar(faq.id)}
                        className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center justify-center gap-2"
                    >
                        <EyeOff className="w-4 h-4" />
                        Desactivar
                    </button>
                    <button
                        onClick={() => {
                            if (confirm('⚠️ ¿Estás COMPLETAMENTE seguro? Esta acción NO se puede deshacer.')) {
                                onEliminar(faq.id);
                            }
                        }}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                    >
                        <Trash2 className="w-4 h-4" />
                        Eliminar
                    </button>
                </div>
            </div>
        </div>
    );
}
