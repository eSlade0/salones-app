import React, { useState, useEffect } from 'react';
import {
    HelpCircle,
    Plus,
    Edit2,
    Trash2,
    Eye,
    EyeOff,
    ArrowUp,
    ArrowDown,
    Save,
    X,
    AlertCircle,
    MessageCircleQuestion
} from 'lucide-react';
import { faqsApi } from '../../api/faqsApi';
import PreguntasUsuariosAdmin from './PreguntasUsuariosAdmin';
import ModalEliminarFAQ from './ModalEliminarFAQ';

const FAQsAdmin = () => {
    const [tabActiva, setTabActiva] = useState('faqs'); // 'faqs' o 'preguntas'
    const [faqs, setFaqs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filtroCategoria, setFiltroCategoria] = useState('');
    const [editando, setEditando] = useState(null);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [faqEliminar, setFaqEliminar] = useState(null); // Para modal de confirmación
    const [faqForm, setFaqForm] = useState({
        titulo: '',
        categoria: 'reservas',
        contenido: '',
        orden: 0,
        activa: true,
        detalles: {}
    });

    const categorias = [
        { value: 'reservas', label: 'Reservas', color: 'bg-emerald-100 text-emerald-700' },
        { value: 'publicar', label: 'Publicar', color: 'bg-blue-100 text-blue-700' },
        { value: 'pagos', label: 'Pagos', color: 'bg-purple-100 text-purple-700' },
        { value: 'cuenta', label: 'Mi Cuenta', color: 'bg-orange-100 text-orange-700' }
    ];

    // Cargar FAQs
    const cargarFaqs = async () => {
        try {
            setLoading(true);
            setError(null);
            const filtros = filtroCategoria ? { categoria: filtroCategoria } : {};
            const data = await faqsApi.getAllFaqs(filtros);
            setFaqs(data);
        } catch (err) {
            setError(err.message);
            console.error('Error cargando FAQs:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarFaqs();
    }, [filtroCategoria]);

    // Manejar cambios en el formulario
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFaqForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    // Crear o actualizar FAQ
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError(null);

            if (editando) {
                await faqsApi.actualizarFaq(editando.id, faqForm);
            } else {
                await faqsApi.crearFaq(faqForm);
            }

            await cargarFaqs();
            cerrarFormulario();
        } catch (err) {
            setError(err.message);
        }
    };

    // Abrir formulario para crear
    const crearNuevaFaq = () => {
        setFaqForm({
            titulo: '',
            categoria: 'reservas',
            contenido: '',
            orden: faqs.length,
            activa: true,
            detalles: {}
        });
        setEditando(null);
        setMostrarFormulario(true);
    };

    // Abrir formulario para editar
    const editarFaq = (faq) => {
        setFaqForm({
            titulo: faq.titulo,
            categoria: faq.categoria,
            contenido: faq.contenido || '',
            orden: faq.orden,
            activa: faq.activa,
            detalles: faq.detalles || {}
        });
        setEditando(faq);
        setMostrarFormulario(true);
    };

    // Cerrar formulario
    const cerrarFormulario = () => {
        setMostrarFormulario(false);
        setEditando(null);
        setFaqForm({
            titulo: '',
            categoria: 'reservas',
            contenido: '',
            orden: 0,
            activa: true,
            detalles: {}
        });
    };

    // Eliminar FAQ (soft o hard delete)
    const eliminarFaq = async (id, permanente = false) => {
        try {
            setError(null);
            await faqsApi.eliminarFaq(id, permanente);
            await cargarFaqs();
            setFaqEliminar(null);
        } catch (err) {
            setError(err.message);
        }
    };

    // Toggle activa/inactiva
    const toggleActiva = async (id) => {
        try {
            setError(null);
            await faqsApi.toggleFaqActiva(id);
            await cargarFaqs();
        } catch (err) {
            setError(err.message);
        }
    };

    // Cambiar orden (subir)
    const subirOrden = async (faq, index) => {
        if (index === 0) return;

        const faqAnterior = faqs[index - 1];

        try {
            setError(null);
            await faqsApi.reordenarFaqs([
                { id: faq.id, orden: faqAnterior.orden },
                { id: faqAnterior.id, orden: faq.orden }
            ]);
            await cargarFaqs();
        } catch (err) {
            setError(err.message);
        }
    };

    // Cambiar orden (bajar)
    const bajarOrden = async (faq, index) => {
        if (index === faqs.length - 1) return;

        const faqSiguiente = faqs[index + 1];

        try {
            setError(null);
            await faqsApi.reordenarFaqs([
                { id: faq.id, orden: faqSiguiente.orden },
                { id: faqSiguiente.id, orden: faq.orden }
            ]);
            await cargarFaqs();
        } catch (err) {
            setError(err.message);
        }
    };

    const getCategoriaColor = (categoria) => {
        return categorias.find(c => c.value === categoria)?.color || 'bg-gray-100 text-gray-700';
    };

    return (
        <div className="space-y-6">
            {/* Header con Tabs */}
            <div>
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                            <HelpCircle className="w-6 h-6 mr-2 text-emerald-600" />
                            Preguntas Frecuentes
                        </h2>
                        <p className="text-gray-600 text-sm mt-1">Gestiona FAQs y preguntas de usuarios</p>
                    </div>
                    {tabActiva === 'faqs' && (
                        <button
                            onClick={crearNuevaFaq}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Nueva FAQ</span>
                        </button>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setTabActiva('faqs')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${tabActiva === 'faqs'
                            ? 'border-emerald-600 text-emerald-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <HelpCircle className="w-4 h-4" />
                            Gestionar FAQs
                        </div>
                    </button>
                    <button
                        onClick={() => setTabActiva('preguntas')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${tabActiva === 'preguntas'
                            ? 'border-emerald-600 text-emerald-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <MessageCircleQuestion className="w-4 h-4" />
                            Preguntas de Usuarios
                        </div>
                    </button>
                </div>
            </div>

            {/* Contenido según tab activa */}
            {tabActiva === 'preguntas' ? (
                <PreguntasUsuariosAdmin />
            ) : (
                <>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
                            <AlertCircle className="w-5 h-5 mr-2" />
                            {error}
                        </div>
                    )}

                    {/* Filtros */}
                    <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                        <div className="flex items-center space-x-4">
                            <label className="text-sm font-medium text-gray-700">Categoría:</label>
                            <select
                                value={filtroCategoria}
                                onChange={(e) => setFiltroCategoria(e.target.value)}
                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            >
                                <option value="">Todas</option>
                                {categorias.map(cat => (
                                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                                ))}
                            </select>
                            <span className="text-sm text-gray-500">
                                {faqs.length} {faqs.length === 1 ? 'FAQ' : 'FAQs'}
                            </span>
                        </div>
                    </div>

                    {/* Lista de FAQs */}
                    {loading ? (
                        <div className="text-center py-12">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                            <p className="text-gray-500 mt-2">Cargando...</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Orden
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Pregunta
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Categoría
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
                                        {faqs.map((faq, index) => (
                                            <tr key={faq.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center space-x-1">
                                                        <button
                                                            onClick={() => subirOrden(faq, index)}
                                                            disabled={index === 0}
                                                            className="p-1 text-gray-400 hover:text-emerald-600 disabled:opacity-30 disabled:cursor-not-allowed"
                                                        >
                                                            <ArrowUp className="w-4 h-4" />
                                                        </button>
                                                        <span className="text-sm text-gray-900 font-medium">{faq.orden}</span>
                                                        <button
                                                            onClick={() => bajarOrden(faq, index)}
                                                            disabled={index === faqs.length - 1}
                                                            className="p-1 text-gray-400 hover:text-emerald-600 disabled:opacity-30 disabled:cursor-not-allowed"
                                                        >
                                                            <ArrowDown className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{faq.titulo}</div>
                                                    {faq.contenido && (
                                                        <div className="text-sm text-gray-500 truncate max-w-md">
                                                            {faq.contenido}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoriaColor(faq.categoria)}`}>
                                                        {categorias.find(c => c.value === faq.categoria)?.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <button
                                                        onClick={() => toggleActiva(faq.id)}
                                                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${faq.activa
                                                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                            }`}
                                                    >
                                                        {faq.activa ? (
                                                            <>
                                                                <Eye className="w-3 h-3 mr-1" />
                                                                Activa
                                                            </>
                                                        ) : (
                                                            <>
                                                                <EyeOff className="w-3 h-3 mr-1" />
                                                                Inactiva
                                                            </>
                                                        )}
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex items-center justify-end space-x-2">
                                                        <button
                                                            onClick={() => editarFaq(faq)}
                                                            className="text-blue-600 hover:text-blue-800 p-1"
                                                            title="Editar"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setFaqEliminar(faq)}
                                                            className="text-red-600 hover:text-red-800 p-1"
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

                            {faqs.length === 0 && (
                                <div className="text-center py-12">
                                    <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">No hay FAQs disponibles</p>
                                    <button
                                        onClick={crearNuevaFaq}
                                        className="mt-4 text-emerald-600 hover:text-emerald-700 font-medium"
                                    >
                                        Crear la primera FAQ
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Modal de Formulario */}
                    {mostrarFormulario && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                                <div className="p-6 border-b border-gray-200">
                                    <h3 className="text-xl font-bold text-gray-900">
                                        {editando ? 'Editar FAQ' : 'Nueva FAQ'}
                                    </h3>
                                </div>

                                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Pregunta *
                                        </label>
                                        <input
                                            type="text"
                                            name="titulo"
                                            value={faqForm.titulo}
                                            onChange={handleChange}
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                            placeholder="¿Cómo puedo...?"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Categoría *
                                        </label>
                                        <select
                                            name="categoria"
                                            value={faqForm.categoria}
                                            onChange={handleChange}
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        >
                                            {categorias.map(cat => (
                                                <option key={cat.value} value={cat.value}>{cat.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Contenido/Respuesta
                                        </label>
                                        <textarea
                                            name="contenido"
                                            value={faqForm.contenido}
                                            onChange={handleChange}
                                            rows="4"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                            placeholder="Texto de respuesta principal..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Orden
                                            </label>
                                            <input
                                                type="number"
                                                name="orden"
                                                value={faqForm.orden}
                                                onChange={handleChange}
                                                min="0"
                                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                            />
                                        </div>

                                        <div className="flex items-center">
                                            <label className="flex items-center space-x-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    name="activa"
                                                    checked={faqForm.activa}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                                                />
                                                <span className="text-sm font-medium text-gray-700">FAQ Activa</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <p className="text-sm text-blue-700">
                                            <strong>Nota:</strong> Para agregar detalles complejos (listas, secciones, colores),
                                            edita el campo JSON "detalles" directamente en la base de datos.
                                        </p>
                                    </div>

                                    <div className="flex justify-end space-x-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={cerrarFormulario}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                                        >
                                            <X className="w-4 h-4" />
                                            <span>Cancelar</span>
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center space-x-2"
                                        >
                                            <Save className="w-4 h-4" />
                                            <span>{editando ? 'Guardar Cambios' : 'Crear FAQ'}</span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Modal de Confirmación de Eliminación */}
            <ModalEliminarFAQ
                faq={faqEliminar}
                onClose={() => setFaqEliminar(null)}
                onDesactivar={(id) => eliminarFaq(id, false)}
                onEliminar={(id) => eliminarFaq(id, true)}
            />
        </div>
    );
};

export default FAQsAdmin;
