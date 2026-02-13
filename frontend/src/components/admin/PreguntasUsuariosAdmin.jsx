import { useState, useEffect } from 'react';
import {
    MessageCircleQuestion,
    CheckCircle,
    Clock,
    Trash2,
    Filter,
    Mail,
    User,
    Calendar,
    AlertCircle,
    Reply,
    Send
} from 'lucide-react';
import { preguntasUsuariosApi } from '../../api/preguntasUsuariosApi';

export default function PreguntasUsuariosAdmin() {
    const [preguntas, setPreguntas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filtroEstado, setFiltroEstado] = useState(''); // '', 'pendiente', 'respondida'
    const [preguntaEliminar, setPreguntaEliminar] = useState(null);
    const [preguntaResponder, setPreguntaResponder] = useState(null);
    const [respuesta, setRespuesta] = useState('');
    const [enviandoRespuesta, setEnviandoRespuesta] = useState(false);
    const [estadisticas, setEstadisticas] = useState({ total: 0, pendientes: 0, respondidas: 0 });

    // Cargar preguntas y estadísticas
    useEffect(() => {
        cargarDatos();
    }, [filtroEstado]);

    const cargarDatos = async () => {
        try {
            setLoading(true);
            setError(null);

            const [preguntasData, estadisticasData] = await Promise.all([
                preguntasUsuariosApi.getTodasLasPreguntas(filtroEstado ? { estado: filtroEstado } : {}),
                preguntasUsuariosApi.getEstadisticas()
            ]);

            setPreguntas(preguntasData);
            setEstadisticas(estadisticasData);
        } catch (err) {
            console.error('Error cargando datos:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Toggle estado de pregunta
    const handleToggleEstado = async (id) => {
        try {
            await preguntasUsuariosApi.toggleEstado(id);
            await cargarDatos(); // Recargar datos
        } catch (err) {
            console.error('Error al cambiar estado:', err);
            alert('Error al cambiar el estado de la pregunta');
        }
    };

    // Eliminar pregunta
    const handleEliminar = async (id) => {
        try {
            await preguntasUsuariosApi.eliminarPregunta(id);
            setPreguntaEliminar(null);
            await cargarDatos(); // Recargar datos
        } catch (err) {
            console.error('Error al eliminar:', err);
            alert('Error al eliminar la pregunta');
        }
    };

    // Responder pregunta
    const handleResponder = async () => {
        if (!respuesta.trim()) {
            alert('Por favor escribe una respuesta');
            return;
        }

        try {
            setEnviandoRespuesta(true);
            await preguntasUsuariosApi.responderPregunta(preguntaResponder.id, respuesta);
            setPreguntaResponder(null);
            setRespuesta('');
            await cargarDatos(); // Recargar datos
            alert('Respuesta enviada exitosamente. El usuario recibirá un email con tu respuesta.');
        } catch (err) {
            console.error('Error al responder:', err);
            alert('Error al enviar la respuesta');
        } finally {
            setEnviandoRespuesta(false);
        }
    };

    // Formatear fecha
    const formatearFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <MessageCircleQuestion className="w-8 h-8 text-emerald-600" />
                    Preguntas de Usuarios
                </h1>
                <p className="text-gray-600 mt-1">Gestiona las preguntas enviadas por los usuarios</p>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-blue-700 font-medium">Total Preguntas</p>
                            <p className="text-3xl font-bold text-blue-900">{estadisticas.total || 0}</p>
                        </div>
                        <MessageCircleQuestion className="w-10 h-10 text-blue-600 opacity-50" />
                    </div>
                </div>

                <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-yellow-700 font-medium">Pendientes</p>
                            <p className="text-3xl font-bold text-yellow-900">{estadisticas.pendientes || 0}</p>
                        </div>
                        <Clock className="w-10 h-10 text-yellow-600 opacity-50" />
                    </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-green-700 font-medium">Respondidas</p>
                            <p className="text-3xl font-bold text-green-900">{estadisticas.respondidas || 0}</p>
                        </div>
                        <CheckCircle className="w-10 h-10 text-green-600 opacity-50" />
                    </div>
                </div>
            </div>

            {/* Filtros */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
                <div className="flex items-center gap-3">
                    <Filter className="w-5 h-5 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Filtrar por estado:</span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFiltroEstado('')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filtroEstado === ''
                                ? 'bg-emerald-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Todas
                        </button>
                        <button
                            onClick={() => setFiltroEstado('pendiente')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filtroEstado === 'pendiente'
                                ? 'bg-yellow-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Pendientes
                        </button>
                        <button
                            onClick={() => setFiltroEstado('respondida')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filtroEstado === 'respondida'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Respondidas
                        </button>
                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Error: {error}
                </div>
            )}

            {/* Loading */}
            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
                </div>
            ) : (
                <>
                    {/* Tabla de Preguntas */}
                    {preguntas.length === 0 ? (
                        <div className="bg-white rounded-lg shadow p-12 text-center">
                            <MessageCircleQuestion className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 text-lg">
                                {filtroEstado
                                    ? `No hay preguntas ${filtroEstado === 'pendiente' ? 'pendientes' : 'respondidas'}`
                                    : 'No hay preguntas aún'
                                }
                            </p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Usuario
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Pregunta
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Fecha
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Estado
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Acciones
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {preguntas.map((pregunta) => (
                                            <tr key={pregunta.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col">
                                                        <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                                                            <User className="w-4 h-4 text-gray-400" />
                                                            {pregunta.usuario_nombre}
                                                        </div>
                                                        <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                                            <Mail className="w-4 h-4" />
                                                            {pregunta.usuario_email}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 max-w-md">
                                                    <p className="text-sm text-gray-900 line-clamp-2">
                                                        {pregunta.pregunta}
                                                    </p>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                                        <Calendar className="w-4 h-4" />
                                                        {formatearFecha(pregunta.creado_en)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {pregunta.estado === 'pendiente' ? (
                                                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                            <Clock className="w-3 h-3" />
                                                            Pendiente
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                            <CheckCircle className="w-3 h-3" />
                                                            Respondida
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end gap-2">
                                                        {pregunta.estado === 'pendiente' && (
                                                            <button
                                                                onClick={() => {
                                                                    setPreguntaResponder(pregunta);
                                                                    setRespuesta('');
                                                                }}
                                                                className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition-colors flex items-center gap-1"
                                                                title="Responder pregunta"
                                                            >
                                                                <Reply className="w-3.5 h-3.5" />
                                                                Responder
                                                            </button>
                                                        )}
                                                        {pregunta.respuesta && (
                                                            <button
                                                                onClick={() => {
                                                                    setPreguntaResponder(pregunta);
                                                                    setRespuesta(pregunta.respuesta);
                                                                }}
                                                                className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-200 transition-colors"
                                                                title="Ver respuesta"
                                                            >
                                                                Ver Respuesta
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => setPreguntaEliminar(pregunta)}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Eliminar"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Modal de Respuesta */}
            {preguntaResponder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full p-6">
                        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Reply className="w-6 h-6 text-emerald-600" />
                            {preguntaResponder.respuesta ? 'Ver Respuesta' : 'Responder Pregunta'}
                        </h3>

                        {/* Info del usuario */}
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                            <p className="text-sm text-gray-600 mb-1">
                                <strong>Usuario:</strong> {preguntaResponder.usuario_nombre}
                            </p>
                            <p className="text-sm text-gray-600">
                                <strong>Email:</strong> {preguntaResponder.usuario_email}
                            </p>
                        </div>

                        {/* Pregunta */}
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
                            <p className="text-sm font-medium text-blue-900 mb-1">Pregunta:</p>
                            <p className="text-gray-800">{preguntaResponder.pregunta}</p>
                        </div>

                        {/* Respuesta existente o textarea */}
                        {preguntaResponder.respuesta && preguntaResponder.estado === 'respondida' ? (
                            <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-4">
                                <p className="text-sm font-medium text-emerald-900 mb-2">Respuesta enviada:</p>
                                <p className="text-gray-800 whitespace-pre-wrap">{preguntaResponder.respuesta}</p>
                                {preguntaResponder.respondido_en && (
                                    <p className="text-xs text-gray-600 mt-3">
                                        Respondido el {formatearFecha(preguntaResponder.respondido_en)}
                                        {preguntaResponder.respondido_por_nombre && ` por ${preguntaResponder.respondido_por_nombre}`}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Tu respuesta:
                                </label>
                                <textarea
                                    value={respuesta}
                                    onChange={(e) => setRespuesta(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[150px] resize-y"
                                    placeholder="Escribe tu respuesta aquí..."
                                    disabled={enviandoRespuesta}
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    El usuario recibirá un email con tu respuesta
                                </p>
                            </div>
                        )}

                        {/* Botones */}
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => {
                                    setPreguntaResponder(null);
                                    setRespuesta('');
                                }}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                disabled={enviandoRespuesta}
                            >
                                {preguntaResponder.respuesta ? 'Cerrar' : 'Cancelar'}
                            </button>
                            {!preguntaResponder.respuesta && (
                                <button
                                    onClick={handleResponder}
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={enviandoRespuesta || !respuesta.trim()}
                                >
                                    {enviandoRespuesta ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            Enviando...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-4 h-4" />
                                            Enviar Respuesta
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación de Eliminación */}
            {preguntaEliminar && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            ¿Eliminar pregunta?
                        </h3>
                        <p className="text-gray-600 mb-2">
                            <strong>Usuario:</strong> {preguntaEliminar.usuario_nombre}
                        </p>
                        <p className="text-gray-600 mb-4">
                            <strong>Pregunta:</strong> {preguntaEliminar.pregunta}
                        </p>
                        <p className="text-sm text-red-600 mb-6">
                            Esta acción no se puede deshacer.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setPreguntaEliminar(null)}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={() => handleEliminar(preguntaEliminar.id)}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
