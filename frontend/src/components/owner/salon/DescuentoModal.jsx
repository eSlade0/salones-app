import React, { useState, useEffect } from 'react';
import { X, Percent, Tag, Loader2, Plus, Trash2, Clock, Calendar, ChevronLeft, ChevronRight, Edit2 } from 'lucide-react';
import { descuentosApi } from '../../../api/descuentosApi';
import { turnosApi } from '../../../api/turnosApi';

const DescuentoModal = ({ isOpen, onClose, salon }) => {
    const [vista, setVista] = useState('lista'); // 'lista' | 'crear' | 'editar'
    const [descuentos, setDescuentos] = useState([]);
    const [turnos, setTurnos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    // Estado del formulario
    const [descuentoEditandoId, setDescuentoEditandoId] = useState(null);
    const [turnoSeleccionado, setTurnoSeleccionado] = useState(null);
    const [porcentaje, setPorcentaje] = useState(15);
    const [motivo, setMotivo] = useState('');
    const [fechasSeleccionadas, setFechasSeleccionadas] = useState([]);
    const [mesActual, setMesActual] = useState(new Date());

    useEffect(() => {
        if (isOpen && salon) {
            cargarDatos();
            setVista('lista');
        }
    }, [isOpen, salon]);

    const cargarDatos = async () => {
        setLoading(true);
        setError(null);
        try {
            const [descuentosData, turnosData] = await Promise.all([
                descuentosApi.getAllDescuentosBySalon(salon.id),
                turnosApi.getTurnosBySalon(salon.id)
            ]);
            setDescuentos(descuentosData);
            setTurnos(turnosData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setDescuentoEditandoId(null);
        setTurnoSeleccionado(null);
        setPorcentaje(15);
        setMotivo('');
        setFechasSeleccionadas([]);
        setMesActual(new Date());
        setError(null);
    };

    const handleCrear = () => {
        resetForm();
        setVista('crear');
    };

    const handleEditar = (desc) => {
        setDescuentoEditandoId(desc.id);
        const turno = turnos.find(t => t.id === desc.turno_id);
        setTurnoSeleccionado(turno || null);
        setPorcentaje(desc.porcentaje);
        setMotivo(desc.motivo || '');
        // Las fechas vienen como array de strings ISO
        const fechas = (desc.fechas || []).map(f => {
            // Normalizar a YYYY-MM-DD
            if (f.length > 10) return f.substring(0, 10);
            return f;
        });
        setFechasSeleccionadas(fechas);
        setMesActual(fechas.length > 0 ? new Date(fechas[0] + 'T12:00:00') : new Date());
        setError(null);
        setVista('editar');
    };

    const handleGuardar = async () => {
        if (!turnoSeleccionado) {
            setError('Selecciona un turno');
            return;
        }
        if (fechasSeleccionadas.length === 0) {
            setError('Selecciona al menos una fecha');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            if (vista === 'editar' && descuentoEditandoId) {
                await descuentosApi.updateDescuento(salon.id, descuentoEditandoId, {
                    porcentaje,
                    motivo: motivo || null,
                    fechas: fechasSeleccionadas,
                    activo: true
                });
            } else {
                await descuentosApi.createDescuento(salon.id, {
                    turno_id: turnoSeleccionado.id,
                    porcentaje,
                    motivo: motivo || null,
                    fechas: fechasSeleccionadas
                });
            }
            await cargarDatos();
            setVista('lista');
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEliminar = async (descuentoId) => {
        if (!confirm('¿Eliminar este descuento?')) return;
        try {
            await descuentosApi.deleteDescuento(salon.id, descuentoId);
            await cargarDatos();
        } catch (err) {
            setError(err.message);
        }
    };

    const toggleFecha = (fechaStr) => {
        setFechasSeleccionadas(prev =>
            prev.includes(fechaStr)
                ? prev.filter(f => f !== fechaStr)
                : [...prev, fechaStr]
        );
    };

    if (!isOpen) return null;

    const precioOriginal = turnoSeleccionado ? parseFloat(turnoSeleccionado.precio) : 0;
    const precioDescuento = precioOriginal - (precioOriginal * porcentaje / 100);
    const esEdicion = vista === 'editar';
    const esFormulario = vista === 'crear' || vista === 'editar';

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-100 rounded-xl">
                            <Percent className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                {vista === 'lista' ? 'Descuentos' : esEdicion ? 'Editar Descuento' : 'Nuevo Descuento'}
                            </h2>
                            <p className="text-sm text-gray-500">{salon?.nombre}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6">
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                        </div>
                    ) : vista === 'lista' ? (
                        <VistaLista
                            descuentos={descuentos}
                            onCrear={handleCrear}
                            onEditar={handleEditar}
                            onEliminar={handleEliminar}
                        />
                    ) : (
                        <VistaFormulario
                            esEdicion={esEdicion}
                            turnos={turnos}
                            turnoSeleccionado={turnoSeleccionado}
                            onSelectTurno={setTurnoSeleccionado}
                            porcentaje={porcentaje}
                            onPorcentajeChange={setPorcentaje}
                            motivo={motivo}
                            onMotivoChange={setMotivo}
                            fechasSeleccionadas={fechasSeleccionadas}
                            onToggleFecha={toggleFecha}
                            mesActual={mesActual}
                            onMesChange={setMesActual}
                            precioOriginal={precioOriginal}
                            precioDescuento={precioDescuento}
                        />
                    )}

                    {error && (
                        <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-200 mt-4">
                            {error}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
                    {esFormulario && (
                        <>
                            <button
                                onClick={() => { resetForm(); setVista('lista'); }}
                                className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Volver
                            </button>
                            <button
                                onClick={handleGuardar}
                                disabled={saving || !turnoSeleccionado || fechasSeleccionadas.length === 0}
                                className="px-5 py-2.5 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {saving ? (
                                    <><Loader2 className="w-4 h-4 animate-spin" /> Guardando...</>
                                ) : esEdicion ? (
                                    'Actualizar Descuento'
                                ) : (
                                    'Guardar Descuento'
                                )}
                            </button>
                        </>
                    )}
                    {vista === 'lista' && (
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                            Cerrar
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// ===== VISTA LISTA =====
const VistaLista = ({ descuentos, onCrear, onEditar, onEliminar }) => {
    const formatearFechas = (fechas) => {
        if (!fechas || fechas.length === 0) return 'Sin fechas';
        const sorted = [...fechas].map(f => f.length > 10 ? f.substring(0, 10) : f).sort();
        if (sorted.length <= 3) {
            return sorted.map(f => {
                const d = new Date(f + 'T12:00:00');
                return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });
            }).join(', ');
        }
        const first = new Date(sorted[0] + 'T12:00:00').toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });
        const last = new Date(sorted[sorted.length - 1] + 'T12:00:00').toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });
        return `${first} → ${last} (${sorted.length} días)`;
    };

    return (
        <div className="space-y-4">
            <button
                onClick={onCrear}
                className="w-full flex items-center justify-center gap-2 p-4 border-2 border-dashed border-orange-300 text-orange-600 rounded-xl hover:bg-orange-50 hover:border-orange-400 transition-all font-medium"
            >
                <Plus className="w-5 h-5" />
                Crear nuevo descuento
            </button>

            {descuentos.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    <Percent className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No hay descuentos configurados</p>
                    <p className="text-sm mt-1">Crea uno para atraer más clientes</p>
                </div>
            ) : (
                descuentos.map((desc) => {
                    const precioOriginal = parseFloat(desc.turno_precio);
                    const precioDesc = Math.round(precioOriginal - (precioOriginal * desc.porcentaje / 100));
                    const fechasNorm = (desc.fechas || []).map(f => f.length > 10 ? f.substring(0, 10) : f);
                    const fechasFuturas = fechasNorm.filter(f => new Date(f + 'T23:59:59') >= new Date());

                    return (
                        <div key={desc.id} className={`border rounded-xl p-4 ${desc.activo && fechasFuturas.length > 0 ? 'border-orange-200 bg-orange-50/50' : 'border-gray-200 bg-gray-50 opacity-60'}`}>
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Clock className="w-4 h-4 text-gray-500" />
                                        <span className="font-semibold text-gray-900">{desc.turno_nombre}</span>
                                        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-bold">
                                            -{desc.porcentaje}%
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                                        <span>{desc.turno_hora_inicio} - {desc.turno_hora_fin}</span>
                                        <span>•</span>
                                        <span className="line-through text-gray-400">${precioOriginal.toLocaleString('es-AR')}</span>
                                        <span className="font-bold text-orange-600">${precioDesc.toLocaleString('es-AR')}</span>
                                    </div>
                                    {desc.motivo && (
                                        <div className="flex items-center gap-1 text-xs text-orange-500 mb-1">
                                            <Tag className="w-3 h-3" />
                                            <span>{desc.motivo}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                                        <Calendar className="w-3 h-3" />
                                        <span>{formatearFechas(desc.fechas)}</span>
                                        {fechasFuturas.length === 0 && (
                                            <span className="text-red-500 font-medium ml-1">• Expirado</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => onEditar(desc)}
                                        className="p-2 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Editar descuento"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => onEliminar(desc.id)}
                                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Eliminar descuento"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    );
};

// ===== VISTA FORMULARIO (Crear / Editar) =====
const VistaFormulario = ({
    esEdicion,
    turnos, turnoSeleccionado, onSelectTurno,
    porcentaje, onPorcentajeChange,
    motivo, onMotivoChange,
    fechasSeleccionadas, onToggleFecha,
    mesActual, onMesChange,
    precioOriginal, precioDescuento
}) => {
    const motivosSugeridos = ['Temporada baja', 'Inauguración', 'Fiestas', 'Promoción especial', 'Fin de semana'];

    return (
        <div className="space-y-6">
            {/* Paso 1: Seleccionar turno */}
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    1. Selecciona un turno
                </label>
                <div className="grid grid-cols-1 gap-2">
                    {turnos.map(turno => (
                        <button
                            key={turno.id}
                            onClick={() => onSelectTurno(turno)}
                            disabled={esEdicion} // En edición no se puede cambiar el turno
                            className={`flex items-center justify-between p-3 border-2 rounded-xl transition-all text-left ${turnoSeleccionado?.id === turno.id
                                    ? 'border-orange-500 bg-orange-50'
                                    : esEdicion
                                        ? 'border-gray-100 bg-gray-50 opacity-40 cursor-not-allowed'
                                        : 'border-gray-200 hover:border-orange-300'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <Clock className="w-4 h-4 text-gray-500" />
                                <div>
                                    <span className="font-medium text-gray-900">{turno.nombre}</span>
                                    <span className="text-sm text-gray-500 ml-2">{turno.hora_inicio} - {turno.hora_fin}</span>
                                </div>
                            </div>
                            <span className="font-bold text-emerald-600">${parseFloat(turno.precio).toLocaleString('es-AR')}</span>
                        </button>
                    ))}
                </div>
                {esEdicion && (
                    <p className="text-xs text-gray-400 mt-1">El turno no se puede cambiar al editar. Eliminá este descuento y creá uno nuevo si necesitás cambiar el turno.</p>
                )}
            </div>

            {turnoSeleccionado && (
                <>
                    {/* Paso 2: Porcentaje */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            2. Porcentaje de descuento
                        </label>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min="5"
                                max="70"
                                step="5"
                                value={porcentaje}
                                onChange={(e) => onPorcentajeChange(parseInt(e.target.value))}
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
                                        if (!isNaN(val) && val >= 1 && val <= 99) onPorcentajeChange(val);
                                    }}
                                    className="w-10 text-center font-bold text-orange-700 bg-transparent outline-none text-lg"
                                />
                                <span className="text-orange-500 font-bold">%</span>
                            </div>
                        </div>
                        {/* Preview */}
                        <div className="mt-2 flex items-center gap-2 text-sm">
                            <span className="text-gray-400 line-through">${precioOriginal.toLocaleString('es-AR')}</span>
                            <span className="font-bold text-orange-600 text-lg">${Math.round(precioDescuento).toLocaleString('es-AR')}</span>
                            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">-{porcentaje}%</span>
                        </div>
                    </div>

                    {/* Paso 3: Motivo */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            3. Motivo <span className="text-gray-400 font-normal">(opcional)</span>
                        </label>
                        <input
                            type="text"
                            value={motivo}
                            onChange={(e) => onMotivoChange(e.target.value)}
                            placeholder="Ej: Temporada baja..."
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none"
                            maxLength={255}
                        />
                        <div className="flex flex-wrap gap-2 mt-2">
                            {motivosSugeridos.map(sug => (
                                <button
                                    key={sug}
                                    type="button"
                                    onClick={() => onMotivoChange(sug)}
                                    className={`text-xs px-3 py-1 rounded-full border transition-all ${motivo === sug
                                            ? 'bg-orange-100 border-orange-300 text-orange-700'
                                            : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300'
                                        }`}
                                >
                                    {sug}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Paso 4: Calendario */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            4. Selecciona las fechas con descuento
                            {fechasSeleccionadas.length > 0 && (
                                <span className="text-orange-500 font-normal ml-2">({fechasSeleccionadas.length} seleccionadas)</span>
                            )}
                        </label>
                        <MiniCalendario
                            mesActual={mesActual}
                            onMesChange={onMesChange}
                            fechasSeleccionadas={fechasSeleccionadas}
                            onToggleFecha={onToggleFecha}
                        />
                    </div>
                </>
            )}
        </div>
    );
};

// ===== MINI CALENDARIO =====
const MiniCalendario = ({ mesActual, onMesChange, fechasSeleccionadas, onToggleFecha }) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const year = mesActual.getFullYear();
    const month = mesActual.getMonth();

    const primerDia = new Date(year, month, 1);
    const ultimoDia = new Date(year, month + 1, 0);
    const diaInicioSemana = primerDia.getDay();

    const diasDelMes = [];
    for (let i = 0; i < diaInicioSemana; i++) {
        diasDelMes.push(null);
    }
    for (let d = 1; d <= ultimoDia.getDate(); d++) {
        diasDelMes.push(d);
    }

    const nombreMes = primerDia.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });

    const irMesAnterior = () => onMesChange(new Date(year, month - 1, 1));
    const irMesSiguiente = () => onMesChange(new Date(year, month + 1, 1));

    const toDateStr = (dia) => {
        const mm = String(month + 1).padStart(2, '0');
        const dd = String(dia).padStart(2, '0');
        return `${year}-${mm}-${dd}`;
    };

    const esPasado = (dia) => {
        const fecha = new Date(year, month, dia);
        return fecha < hoy;
    };

    return (
        <div className="border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
                <button onClick={irMesAnterior} className="p-1.5 hover:bg-gray-100 rounded-lg">
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-semibold text-gray-800 capitalize">{nombreMes}</span>
                <button onClick={irMesSiguiente} className="p-1.5 hover:bg-gray-100 rounded-lg">
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-1">
                {['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'].map(d => (
                    <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {diasDelMes.map((dia, i) => {
                    if (dia === null) return <div key={`empty-${i}`} />;

                    const fechaStr = toDateStr(dia);
                    const seleccionada = fechasSeleccionadas.includes(fechaStr);
                    const pasado = esPasado(dia);

                    return (
                        <button
                            key={dia}
                            onClick={() => !pasado && onToggleFecha(fechaStr)}
                            disabled={pasado}
                            className={`
                aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-all
                ${pasado
                                    ? 'text-gray-300 cursor-not-allowed'
                                    : seleccionada
                                        ? 'bg-orange-500 text-white shadow-sm'
                                        : 'text-gray-700 hover:bg-orange-100 cursor-pointer'
                                }
              `}
                        >
                            {dia}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default DescuentoModal;
