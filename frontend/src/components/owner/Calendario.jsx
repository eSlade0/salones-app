import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock, X, Lock, Unlock, Plus, User, Phone, Mail, DollarSign } from 'lucide-react';
import { useReservasPropietario } from '../../hooks/useReservasPropietario';
import { diasBloqueadosApi } from '../../api/diasBloqueadosApi';
import { reservasApi } from '../../api/reservasApi';
import { turnosApi } from '../../api/turnosApi';
import { salonesApi } from '../../api/salonesApi';
import { usuariosApi } from '../../api/usuariosApi';
import Swal from 'sweetalert2';

const Calendario = ({ user }) => {
  const [fechaActual, setFechaActual] = useState(new Date());
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [diasBloqueados, setDiasBloqueados] = useState([]);
  const [loadingBloqueados, setLoadingBloqueados] = useState(false);
  const [salonSeleccionado, setSalonSeleccionado] = useState(null);
  const [showBloquearModal, setShowBloquearModal] = useState(false);
  const [showCrearReservaModal, setShowCrearReservaModal] = useState(false);
  const [fechaParaBloquear, setFechaParaBloquear] = useState(null);
  const [fechaParaReserva, setFechaParaReserva] = useState(null);
  const [motivoBloqueo, setMotivoBloqueo] = useState('');
  const [loadingCrearReserva, setLoadingCrearReserva] = useState(false);
  const [turnos, setTurnos] = useState([]);
  const [loadingTurnos, setLoadingTurnos] = useState(false);
  const [turnoSeleccionadoId, setTurnoSeleccionadoId] = useState('');
  // 🆕 Estados para sistema híbrido
  const [tipoCliente, setTipoCliente] = useState('cliente_externo'); // 'usuario_registrado' | 'cliente_externo'
  const [busquedaUsuario, setBusquedaUsuario] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [loadingBusqueda, setLoadingBusqueda] = useState(false);

  // Estado para el formulario de nueva reserva
  const [nuevaReserva, setNuevaReserva] = useState({
    cliente_nombre: '',
    cliente_email: '',
    cliente_telefono: '',
    hora_inicio: '',
    hora_fin: '',
    precio_total: '',
    notas: ''
  });

  const { reservas, loading, refetch } = useReservasPropietario();
  const [salones, setSalones] = useState([]);
  const [loadingSalones, setLoadingSalones] = useState(false);

  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  // Colores por estado
  const estadoColores = {
    confirmada: 'bg-green-500',
    pendiente: 'bg-yellow-500',
    cancelada: 'bg-red-500',
    completada: 'bg-blue-500'
  };

  const estadoBorderColores = {
    confirmada: 'border-green-300',
    pendiente: 'border-yellow-300',
    cancelada: 'border-red-300',
    completada: 'border-blue-300'
  };

  const estadoBgColores = {
    confirmada: 'bg-green-100',
    pendiente: 'bg-yellow-100',
    cancelada: 'bg-red-100',
    completada: 'bg-blue-100'
  };

  const estadoTextColores = {
    confirmada: 'text-green-800',
    pendiente: 'text-yellow-800',
    cancelada: 'text-red-800',
    completada: 'text-blue-800'
  };

  // Navegación del calendario
  const mesAnterior = () => {
    setFechaActual(new Date(fechaActual.getFullYear(), fechaActual.getMonth() - 1, 1));
  };

  const mesSiguiente = () => {
    setFechaActual(new Date(fechaActual.getFullYear(), fechaActual.getMonth() + 1, 1));
  };

  const irAHoy = () => {
    setFechaActual(new Date());
  };

  // Obtener días del mes
  const obtenerDiasDelMes = useMemo(() => {
    const año = fechaActual.getFullYear();
    const mes = fechaActual.getMonth();

    const primerDia = new Date(año, mes, 1);
    const ultimoDia = new Date(año, mes + 1, 0);

    const diasAnteriores = [];
    for (let i = primerDia.getDay() - 1; i >= 0; i--) {
      const fecha = new Date(año, mes, -i);
      diasAnteriores.push({
        fecha,
        esDelMes: false,
        numero: fecha.getDate()
      });
    }

    const diasDelMes = [];
    for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
      const fecha = new Date(año, mes, dia);
      diasDelMes.push({
        fecha,
        esDelMes: true,
        numero: dia
      });
    }

    const totalCeldas = Math.ceil((diasAnteriores.length + diasDelMes.length) / 7) * 7;
    const diasSiguientes = [];
    const diasRestantes = totalCeldas - diasAnteriores.length - diasDelMes.length;

    for (let i = 1; i <= diasRestantes; i++) {
      const fecha = new Date(año, mes + 1, i);
      diasSiguientes.push({
        fecha,
        esDelMes: false,
        numero: fecha.getDate()
      });
    }

    return [...diasAnteriores, ...diasDelMes, ...diasSiguientes];
  }, [fechaActual]);

  // Obtener eventos de un día específico
  const obtenerEventosDelDia = (fecha) => {
    const fechaStr = fecha.toISOString().split('T')[0];
    return reservas.filter(reserva => {
      const reservaFecha = new Date(reserva.fecha_evento).toISOString().split('T')[0];
      return reservaFecha === fechaStr && reserva.salon_id === salonSeleccionado?.id;
    });
  };

  // Verificar si es hoy
  const esHoy = (fecha) => {
    const hoy = new Date();
    return fecha.toDateString() === hoy.toDateString();
  };

  // Verificar si una fecha está en el pasado
  const esPasado = (fecha) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaComparar = new Date(fecha);
    fechaComparar.setHours(0, 0, 0, 0);
    return fechaComparar < hoy;
  };

  const verDetallesEvento = (evento) => {
    setEventoSeleccionado(evento);
    setMostrarModal(true);
  };

  // Cargar días bloqueados
  const cargarDiasBloqueados = async () => {
    setLoadingBloqueados(true);
    try {
      const response = await diasBloqueadosApi.getDiasBloqueadosByPropietario();
      setDiasBloqueados(response.diasBloqueados || []);
    } catch (error) {
      console.error('Error al cargar días bloqueados:', error);
    } finally {
      setLoadingBloqueados(false);
    }
  };

  // Cargar turnos del salón seleccionado
  const cargarTurnos = async () => {
    if (!salonSeleccionado) return;

    setLoadingTurnos(true);
    try {
      const data = await turnosApi.getTurnosBySalon(salonSeleccionado.id);
      setTurnos(data);
    } catch (error) {
      console.error('Error al cargar turnos:', error);
    } finally {
      setLoadingTurnos(false);
    }
  };

  // Efecto para cargar turnos cuando cambia el salón seleccionado
  useEffect(() => {
    if (salonSeleccionado) {
      cargarTurnos();
    } else {
      setTurnos([]);
    }
  }, [salonSeleccionado]);

  // Verificar si un día está bloqueado
  const esDiaBloqueado = (fecha) => {
    const fechaStr = fecha.toISOString().split('T')[0];
    return diasBloqueados.some(dia => {
      const diaFecha = new Date(dia.fecha).toISOString().split('T')[0];
      return diaFecha === fechaStr && dia.salon_id === salonSeleccionado?.id;
    });
  };

  // Obtener información del día bloqueado
  const getDiaBloqueado = (fecha) => {
    const fechaStr = fecha.toISOString().split('T')[0];
    return diasBloqueados.find(dia => {
      const diaFecha = new Date(dia.fecha).toISOString().split('T')[0];
      return diaFecha === fechaStr && dia.salon_id === salonSeleccionado?.id;
    });
  };

  // Verificar si un día está disponible para crear reserva
  const diaDisponibleParaReserva = (fecha) => {
    if (esPasado(fecha)) return false;
    if (esDiaBloqueado(fecha)) return false;
    const eventos = obtenerEventosDelDia(fecha);
    // Si no hay eventos o solo hay eventos cancelados, está disponible
    return eventos.length === 0 || eventos.every(e => e.estado === 'cancelada');
  };

  // Abrir modal para bloquear día
  const abrirModalBloquear = (fecha, e) => {
    e.stopPropagation();
    if (!salonSeleccionado) {
      Swal.fire({ icon: 'warning', title: 'Atención', text: 'Por favor selecciona un salón primero' });
      return;
    }

    const diaBloqueado = getDiaBloqueado(fecha);

    if (diaBloqueado) {
      desbloquearDia(diaBloqueado.id);
    } else {
      setFechaParaBloquear(fecha);
      setMotivoBloqueo('');
      setShowBloquearModal(true);
    }
  };

  // Abrir modal para crear reserva
  const abrirModalCrearReserva = (fecha) => {
    if (!salonSeleccionado) {
      Swal.fire({ icon: 'warning', title: 'Atención', text: 'Por favor selecciona un salón primero' });
      return;
    }

    if (!diaDisponibleParaReserva(fecha)) {
      return;
    }

    setFechaParaReserva(fecha);
    setNuevaReserva({
      cliente_nombre: '',
      cliente_email: '',
      cliente_telefono: '',
      hora_inicio: '',
      hora_fin: '',
      precio_total: '',
      notas: ''
    });
    setTurnoSeleccionadoId('');
    // Reset hybrid system states
    setTipoCliente('cliente_externo');
    setBusquedaUsuario('');
    setResultadosBusqueda([]);
    setUsuarioSeleccionado(null);
    setShowCrearReservaModal(true);
  };

  // Bloquear día con motivo
  const bloquearDia = async () => {
    if (!fechaParaBloquear || !salonSeleccionado) return;

    const fechaStr = fechaParaBloquear.toISOString().split('T')[0];
    const motivo = motivoBloqueo.trim() || null;

    try {
      const response = await diasBloqueadosApi.createDiaBloqueado(
        salonSeleccionado.id,
        fechaStr,
        motivo
      );
      setDiasBloqueados(prev => [...prev, response.diaBloqueado]);
      setShowBloquearModal(false);
      setFechaParaBloquear(null);
      setMotivoBloqueo('');
    } catch (error) {
      console.error('Error al bloquear el día:', error);
      Swal.fire({ icon: 'error', title: 'Error', text: 'Error al bloquear el día: ' + error.message });
    }
  };

  // Desbloquear día
  const desbloquearDia = async (diaBloqueadoId) => {
    try {
      await diasBloqueadosApi.deleteDiaBloqueado(diaBloqueadoId);
      setDiasBloqueados(prev => prev.filter(dia => dia.id !== diaBloqueadoId));
    } catch (error) {
      console.error('Error al desbloquear el día:', error);
      Swal.fire({ icon: 'error', title: 'Error', text: 'Error al desbloquear el día: ' + error.message });
    }
  };

  // 🆕 Buscar usuarios (con debounce)
  const buscarUsuariosHandler = async (query) => {
    if (!query || query.trim().length < 2) {
      setResultadosBusqueda([]);
      return;
    }

    setLoadingBusqueda(true);
    try {
      const usuarios = await usuariosApi.buscarUsuarios(query);
      setResultadosBusqueda(usuarios);
    } catch (error) {
      console.error('Error al buscar usuarios:', error);
      setResultadosBusqueda([]);
    } finally {
      setLoadingBusqueda(false);
    }
  };

  // Seleccionar usuario de los resultados
  const seleccionarUsuario = (usuario) => {
    setUsuarioSeleccionado(usuario);
    setBusquedaUsuario(`${usuario.nombre} (${usuario.email})`);
    setResultadosBusqueda([]);
  };

  // Crear reserva manual - SISTEMA HÍBRIDO
  const crearReservaManual = async () => {
    if (!fechaParaReserva || !salonSeleccionado) return;

    // Validaciones según tipo_cliente
    if (tipoCliente === 'cliente_externo') {
      if (!nuevaReserva.cliente_nombre.trim()) {
        Swal.fire({ icon: 'warning', title: 'Faltan datos', text: 'Por favor ingresa el nombre del cliente' });
        return;
      }
    } else if (tipoCliente === 'usuario_registrado') {
      if (!usuarioSeleccionado) {
        Swal.fire({ icon: 'warning', title: 'Selección requerida', text: 'Por favor selecciona un usuario registrado de la lista' });
        return;
      }
    }

    if (!nuevaReserva.hora_inicio || !nuevaReserva.hora_fin) {
      Swal.fire({ icon: 'warning', title: 'Horario requerido', text: 'Por favor selecciona el horario de inicio y fin' });
      return;
    }
    if (!nuevaReserva.precio_total || parseFloat(nuevaReserva.precio_total) <= 0) {
      Swal.fire({ icon: 'warning', title: 'Precio inválido', text: 'Por favor ingresa un precio válido mayor a 0' });
      return;
    }

    setLoadingCrearReserva(true);

    try {
      const fechaStr = fechaParaReserva.toISOString().split('T')[0];

      const reservaData = {
        salon_id: salonSeleccionado.id,
        fecha_evento: fechaStr,
        hora_inicio: nuevaReserva.hora_inicio,
        hora_fin: nuevaReserva.hora_fin,
        precio_total: parseFloat(nuevaReserva.precio_total),
        estado: 'confirmada', // Las reservas manuales se confirman automáticamente
        tipo_cliente: tipoCliente,
        notas: nuevaReserva.notas.trim() || null
      };

      // Agregar datos según tipo de cliente
      if (tipoCliente === 'usuario_registrado') {
        reservaData.usuario_id = usuarioSeleccionado.usuario_id;
      } else {
        reservaData.cliente_nombre = nuevaReserva.cliente_nombre.trim();
        reservaData.cliente_email = nuevaReserva.cliente_email.trim() || null;
        reservaData.cliente_telefono = nuevaReserva.cliente_telefono.trim() || null;
      }

      await reservasApi.createReservaManual(reservaData);

      // Recargar reservas
      await refetch();

      // Cerrar modal y limpiar
      setShowCrearReservaModal(false);
      setFechaParaReserva(null);
      setNuevaReserva({
        cliente_nombre: '',
        cliente_email: '',
        cliente_telefono: '',
        hora_inicio: '',
        hora_fin: '',
        precio_total: '',
        notas: ''
      });
      setTipoCliente('cliente_externo');
      setBusquedaUsuario('');
      setUsuarioSeleccionado(null);

      const clienteNombre = tipoCliente === 'usuario_registrado'
        ? usuarioSeleccionado.nombre
        : nuevaReserva.cliente_nombre;
      
      Swal.fire({
        icon: 'success',
        title: '¡Reserva Creada!',
        text: `Reserva creada exitosamente para ${clienteNombre}`,
        timer: 3000,
        showConfirmButton: false
      });
    } catch (error) {
      console.error('Error al crear la reserva:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error de creación',
        text: 'Error al crear la reserva: ' + (error.response?.data?.message || error.message)
      });
    } finally {
      setLoadingCrearReserva(false);
    }
  };

  // Cerrar modales
  const cerrarModalBloquear = () => {
    setShowBloquearModal(false);
    setFechaParaBloquear(null);
    setMotivoBloqueo('');
  };

  const cerrarModalCrearReserva = () => {
    setShowCrearReservaModal(false);
    setFechaParaReserva(null);
    setNuevaReserva({
      cliente_nombre: '',
      cliente_email: '',
      cliente_telefono: '',
      hora_inicio: '',
      hora_fin: '',
      precio_total: '',
      notas: ''
    });
    setTurnoSeleccionadoId('');
  };

  // Cargar días bloqueados al montar el componente
  useEffect(() => {
    cargarDiasBloqueados();
  }, []);

  useEffect(() => {
    const fetchSalones = async () => {
      setLoadingSalones(true);
      try {
        const data = await salonesApi.getSalonesPropietario();
        setSalones(data);
      } catch (error) {
        console.error('Error al cargar salones:', error);
      } finally {
        setLoadingSalones(false);
      }
    };
    fetchSalones();
  }, []);

  // Seleccionar el primer salón por defecto
  useEffect(() => {
    if (salones.length > 0 && !salonSeleccionado) {
      setSalonSeleccionado(salones[0]);
    }
  }, [salones, salonSeleccionado]);

  // Calcular estadísticas del mes
  const estadisticasMes = useMemo(() => {
    const año = fechaActual.getFullYear();
    const mes = fechaActual.getMonth();

    const reservasMes = reservas.filter(r => {
      const fecha = new Date(r.fecha_evento);
      return fecha.getFullYear() === año &&
        fecha.getMonth() === mes &&
        r.salon_id === salonSeleccionado?.id;
    });

    const diasOcupados = new Set(reservasMes
      .filter(r => r.estado !== 'cancelada')
      .map(r => new Date(r.fecha_evento).toISOString().split('T')[0])
    ).size;

    const ultimoDia = new Date(año, mes + 1, 0).getDate();
    const diasDisponibles = ultimoDia - diasOcupados;

    const pendientes = reservasMes.filter(r => r.estado === 'pendiente').length;
    const confirmadas = reservasMes.filter(r => r.estado === 'confirmada').length;

    const tasaOcupacion = ultimoDia > 0 ? Math.round((diasOcupados / ultimoDia) * 100) : 0;

    return {
      diasOcupados,
      diasDisponibles,
      pendientes,
      tasaOcupacion
    };
  }, [reservas, fechaActual, salonSeleccionado]);

  const dias = obtenerDiasDelMes;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Calendario de Ocupación</h1>
          <p className="text-sm md:text-base text-gray-600">Vista general de la disponibilidad de tus salones</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {salones.length > 0 && (
            <select
              value={salonSeleccionado?.id || ''}
              onChange={(e) => {
                const salon = salones.find(s => s.id === parseInt(e.target.value));
                setSalonSeleccionado(salon);
              }}
              className="px-3 md:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm md:text-base"
            >
              {salones.map(salon => (
                <option key={salon.id} value={salon.id}>
                  {salon.nombre}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={irAHoy}
            className="bg-emerald-600 text-white px-3 md:px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors text-sm md:text-base"
          >
            Hoy
          </button>
        </div>
      </div>

      {/* Controles del Calendario */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div className="flex items-center justify-between md:justify-start w-full md:w-auto space-x-4">
            <button
              onClick={mesAnterior}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl md:text-2xl font-semibold text-gray-900 text-center flex-1 md:flex-none">
              {meses[fechaActual.getMonth()]} {fechaActual.getFullYear()}
            </h2>
            <button
              onClick={mesSiguiente}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Leyenda */}
          <div className="flex flex-wrap items-center gap-3 md:gap-4 text-xs sm:text-sm">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Confirmada</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Pendiente</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Completada</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Bloqueado</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <div className="min-w-[800px]">
            {/* Días de la semana */}
            <div className="grid grid-cols-7 gap-px bg-gray-200 mb-px">
              {diasSemana.map((dia) => (
                <div key={dia} className="bg-gray-50 p-2 sm:p-3 text-center text-sm font-medium text-gray-700">
                  {dia}
                </div>
              ))}
            </div>

            {/* Calendario */}
            <div className="grid grid-cols-7 gap-px bg-gray-200">
              {dias.map((dia, index) => {
                const eventosDelDia = obtenerEventosDelDia(dia.fecha);
                const diaBloqueado = esDiaBloqueado(dia.fecha);
                const infoDiaBloqueado = getDiaBloqueado(dia.fecha);
                const disponibleParaReserva = diaDisponibleParaReserva(dia.fecha);

                return (
                  <div
                    key={index}
                    onClick={() => dia.esDelMes && disponibleParaReserva && abrirModalCrearReserva(dia.fecha)}
                    className={`bg-white p-2 min-h-[100px] sm:min-h-[120px] relative ${dia.esDelMes ? '' : 'bg-gray-50 text-gray-400'
                      } ${esHoy(dia.fecha) ? 'ring-2 ring-emerald-500 ring-inset' : ''} ${diaBloqueado ? 'bg-red-50' : ''
                      } ${dia.esDelMes && disponibleParaReserva ? 'cursor-pointer hover:bg-emerald-50' : ''
                      } transition-colors`}
                  >
                    <div className={`text-sm font-medium mb-1 flex items-center justify-between ${esHoy(dia.fecha) ? 'text-emerald-600' : ''
                      }`}>
                      <span>{dia.numero}</span>
                      <div className="flex items-center gap-1">
                        {dia.esDelMes && disponibleParaReserva && salonSeleccionado && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              abrirModalCrearReserva(dia.fecha);
                            }}
                            className="p-1 rounded-full bg-emerald-100 text-emerald-600 hover:bg-emerald-200 transition-colors"
                            title="Crear reserva"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        )}
                        {dia.esDelMes && salonSeleccionado && (
                          <button
                            onClick={(e) => abrirModalBloquear(dia.fecha, e)}
                            className={`p-1 rounded-full hover:bg-gray-200 transition-colors ${diaBloqueado ? 'text-red-600' : 'text-gray-400'
                              }`}
                            title={diaBloqueado ? 'Desbloquear día' : 'Bloquear día'}
                          >
                            {diaBloqueado ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Indicador de día bloqueado */}
                    {diaBloqueado && (
                      <div className="mb-2 p-1 bg-red-100 border border-red-200 rounded text-xs text-red-800">
                        <div className="flex items-center">
                          <Lock className="w-3 h-3 mr-1" />
                          <span className="truncate">
                            {infoDiaBloqueado?.motivo || 'Bloqueado'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Eventos del día */}
                    <div className="space-y-1">
                      {eventosDelDia.slice(0, 2).map((evento) => (
                        <button
                          key={evento.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            verDetallesEvento(evento);
                          }}
                          className={`w-full text-left p-1 rounded text-xs border ${estadoBgColores[evento.estado]
                            } ${estadoBorderColores[evento.estado]
                            } ${estadoTextColores[evento.estado]
                            } hover:opacity-80 transition-opacity`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="truncate flex-1">{evento.cliente_nombre}</span>
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 ml-1 ${estadoColores[evento.estado]}`}></div>
                          </div>
                          <div className="text-[10px] opacity-75 flex items-center mt-0.5">
                            <Clock className="w-3 h-3 mr-1" />
                            {evento.hora_inicio?.slice(0, 5)}
                          </div>
                        </button>
                      ))}

                      {eventosDelDia.length > 2 && (
                        <div className="text-xs text-gray-500 text-center font-medium mt-1">
                          +{eventosDelDia.length - 2} más
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Resumen del mes */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Días Ocupados</p>
              <p className="text-2xl font-bold text-gray-900">{estadisticasMes.diasOcupados}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <div className="w-6 h-6 bg-red-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Días Disponibles</p>
              <p className="text-2xl font-bold text-gray-900">{estadisticasMes.diasDisponibles}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <div className="w-6 h-6 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Reservas Pendientes</p>
              <p className="text-2xl font-bold text-gray-900">{estadisticasMes.pendientes}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <div className="w-6 h-6 bg-yellow-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tasa de Ocupación</p>
              <p className="text-2xl font-bold text-gray-900">{estadisticasMes.tasaOcupacion}%</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <div className="w-6 h-6 bg-blue-500 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Detalles del Evento */}
      {mostrarModal && eventoSeleccionado && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Detalles de la Reserva</h2>
                <button
                  onClick={() => setMostrarModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-sm text-gray-500">Salón</span>
                  <p className="font-medium text-gray-900">{eventoSeleccionado.salon_nombre}</p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Cliente</span>
                  <p className="font-medium text-gray-900">{eventoSeleccionado.cliente_nombre}</p>
                </div>

                {eventoSeleccionado.cliente_email && (
                  <div>
                    <span className="text-sm text-gray-500">Email</span>
                    <p className="font-medium text-gray-900">{eventoSeleccionado.cliente_email}</p>
                  </div>
                )}

                {eventoSeleccionado.cliente_telefono && (
                  <div>
                    <span className="text-sm text-gray-500">Teléfono</span>
                    <p className="font-medium text-gray-900">{eventoSeleccionado.cliente_telefono}</p>
                  </div>
                )}

                <div>
                  <span className="text-sm text-gray-500">Fecha</span>
                  <p className="font-medium text-gray-900">
                    {new Date(eventoSeleccionado.fecha_evento).toLocaleDateString('es-AR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Horario</span>
                  <p className="font-medium text-gray-900 flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    {eventoSeleccionado.hora_inicio?.slice(0, 5)} - {eventoSeleccionado.hora_fin?.slice(0, 5)}
                  </p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Precio</span>
                  <p className="font-medium text-emerald-600 text-lg">
                    ${parseFloat(eventoSeleccionado.precio_total).toLocaleString('es-AR')}
                  </p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">Estado</span>
                  <div className="flex items-center mt-1">
                    <div className={`w-3 h-3 rounded-full mr-2 ${estadoColores[eventoSeleccionado.estado]}`}></div>
                    <span className="font-medium capitalize">{eventoSeleccionado.estado}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setMostrarModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para bloquear día */}
      {showBloquearModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Bloquear Día</h2>
                <p className="text-gray-600 mt-1">
                  {fechaParaBloquear && new Date(fechaParaBloquear).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <button
                onClick={cerrarModalBloquear}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo del bloqueo (opcional)
                </label>
                <textarea
                  value={motivoBloqueo}
                  onChange={(e) => setMotivoBloqueo(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                  rows="3"
                  placeholder="Ej: Mantenimiento, Refacciones, Evento privado..."
                  maxLength="200"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {motivoBloqueo.length}/200 caracteres
                </p>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-red-900 mb-1">¿Qué significa bloquear un día?</h3>
                    <p className="text-sm text-red-800">
                      Los usuarios no podrán hacer reservas en este día. Es útil para mantenimiento,
                      refacciones o eventos privados.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={cerrarModalBloquear}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={bloquearDia}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  Bloquear Día
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para crear reserva manual */}
      {showCrearReservaModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Agendar Turno Manual</h2>
                <p className="text-gray-600 mt-1">
                  {fechaParaReserva && new Date(fechaParaReserva).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
                <p className="text-sm text-emerald-600 mt-1">
                  Salón: {salonSeleccionado?.nombre}
                </p>
              </div>
              <button
                onClick={cerrarModalCrearReserva}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* TOGGLE: Tipo de Cliente */}
              <div className="bg-gradient-to-r from-emerald-50 to-blue-50 border border-emerald-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Tipo de Cliente</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTipoCliente('cliente_externo');
                      setResultadosBusqueda([]);
                      setUsuarioSeleccionado(null);
                      setBusquedaUsuario('');
                    }}
                    className={`p-3 rounded-lg border-2 transition-all ${tipoCliente === 'cliente_externo'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                  >
                    <User className="w-5 h-5 mx-auto mb-1" />
                    <div className="text-sm font-medium">Cliente Externo</div>
                    <div className="text-xs opacity-75">Datos manuales</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTipoCliente('usuario_registrado');
                      setNuevaReserva({ ...nuevaReserva, cliente_nombre: '', cliente_email: '', cliente_telefono: '' });
                    }}
                    className={`p-3 rounded-lg border-2 transition-all ${tipoCliente === 'usuario_registrado'
                      ? 'border-blue-500 bg-blue-50 text-blue-900'
                      : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                  >
                    <Mail className="w-5 h-5 mx-auto mb-1" />
                    <div className="text-sm font-medium">Usuario Registrado</div>
                    <div className="text-xs opacity-75">Buscar por email</div>
                  </button>
                </div>
              </div>

              {/* Información del cliente - CONDICIONAL */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <User className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-semibold text-emerald-900">
                    {tipoCliente === 'usuario_registrado' ? 'Buscar Usuario' : 'Información del Cliente'}
                  </h3>
                </div>

                {tipoCliente === 'usuario_registrado' ? (
                  /* Búsqueda de usuario registrado */
                  <div className="space-y-4">
                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Buscar por nombre o email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={busquedaUsuario}
                        onChange={(e) => {
                          setBusquedaUsuario(e.target.value);
                          if (e.target.value.length >= 2) {
                            buscarUsuariosHandler(e.target.value);
                          } else {
                            setResultadosBusqueda([]);
                          }
                        }}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Escribe nombre o email..."
                        disabled={!!usuarioSeleccionado}
                      />
                      {loadingBusqueda && (
                        <div className="absolute right-3 top-11">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                        </div>
                      )}
                    </div>

                    {/* Resultados de búsqueda */}
                    {resultadosBusqueda.length > 0 && !usuarioSeleccionado && (
                      <div className="border border-gray-300 rounded-lg max-h-48 overflow-y-auto">
                        {resultadosBusqueda.map((usuario) => (
                          <button
                            key={usuario.usuario_id}
                            type="button"
                            onClick={() => seleccionarUsuario(usuario)}
                            className="w-full px-4 py-3 text-left hover:bg-blue-50 border-b border-gray-200 last:border-b-0 transition-colors"
                          >
                            <div className="font-medium text-gray-900">{usuario.nombre}</div>
                            <div className="text-sm text-gray-600">{usuario.email}</div>
                            {usuario.telefono && (
                              <div className="text-xs text-gray-500">{usuario.telefono}</div>
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Usuario seleccionado */}
                    {usuarioSeleccionado && (
                      <div className="bg-blue-100 border border-blue-300 rounded-lg p-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-medium text-blue-900">{usuarioSeleccionado.nombre}</div>
                            <div className="text-sm text-blue-700">{usuarioSeleccionado.email}</div>
                            {usuarioSeleccionado.telefono && (
                              <div className="text-xs text-blue-600">{usuarioSeleccionado.telefono}</div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setUsuarioSeleccionado(null);
                              setBusquedaUsuario('');
                              setResultadosBusqueda([]);
                            }}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Formulario manual para cliente externo */
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre completo <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={nuevaReserva.cliente_nombre}
                        onChange={(e) => setNuevaReserva({ ...nuevaReserva, cliente_nombre: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        placeholder="Juan Pérez"
                        maxLength="100"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="email"
                            value={nuevaReserva.cliente_email}
                            onChange={(e) => setNuevaReserva({ ...nuevaReserva, cliente_email: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            placeholder="juan@email.com"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Teléfono
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="tel"
                            value={nuevaReserva.cliente_telefono}
                            onChange={(e) => setNuevaReserva({ ...nuevaReserva, cliente_telefono: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            placeholder="3834123456"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Selección de Turno */}
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-5 h-5 text-purple-600" />
                  <h3 className="font-semibold text-purple-900">Seleccionar Turno</h3>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Turno disponible <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={turnoSeleccionadoId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setTurnoSeleccionadoId(id);
                      if (id) {
                        const turno = turnos.find(t => t.id === parseInt(id));
                        if (turno) {
                          setNuevaReserva(prev => ({
                            ...prev,
                            hora_inicio: turno.hora_inicio,
                            hora_fin: turno.hora_fin,
                            precio_total: turno.precio
                          }));
                        }
                      } else {
                        setNuevaReserva(prev => ({
                          ...prev,
                          hora_inicio: '',
                          hora_fin: '',
                          precio_total: ''
                        }));
                      }
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  >
                    <option value="">-- Selecciona un turno --</option>
                    {turnos.length === 0 ? (
                      <option value="" disabled>No hay turnos configurados para este salón</option>
                    ) : (
                      turnos.map(turno => (
                        <option key={turno.id} value={turno.id}>
                          {turno.nombre} ({turno.hora_inicio?.slice(0, 5)} - {turno.hora_fin?.slice(0, 5)}) - ${parseFloat(turno.precio).toLocaleString('es-AR')}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Mostrar detalles si hay turno seleccionado */}
                {turnoSeleccionadoId && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-purple-200">
                    <div>
                      <span className="block text-sm font-medium text-gray-500">Horario del evento</span>
                      <span className="block text-lg font-semibold text-gray-900">
                        {nuevaReserva.hora_inicio?.slice(0, 5)} - {nuevaReserva.hora_fin?.slice(0, 5)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-sm font-medium text-gray-500">Precio Total</span>
                      <span className="block text-lg font-semibold text-green-600">
                        ${parseFloat(nuevaReserva.precio_total).toLocaleString('es-AR')}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Notas adicionales */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notas adicionales
                </label>
                <textarea
                  value={nuevaReserva.notas}
                  onChange={(e) => setNuevaReserva({ ...nuevaReserva, notas: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                  rows="3"
                  placeholder="Información adicional sobre la reserva..."
                  maxLength="500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {nuevaReserva.notas.length}/500 caracteres
                </p>
              </div>

              {/* Información importante */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-xs font-bold">i</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900 mb-1">Información importante</h3>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• La reserva se creará con estado <strong className="text-green-600">Confirmada</strong></li>
                      <li>• Este día quedará bloqueado en el calendario público</li>
                      <li>• Los clientes no podrán reservar este día para este salón</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            {/* Footer con botones */}
            <div className="flex justify-end space-x-3 p-6 border-t bg-gray-50 sticky bottom-0">
              <button
                onClick={cerrarModalCrearReserva}
                disabled={loadingCrearReserva}
                className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={crearReservaManual}
                disabled={loadingCrearReserva}
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingCrearReserva ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Creando...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Crear Reserva
                  </>
                )}
              </button>
            </div>
          </div>
        </div >
      )}
    </div >
  );
};

export default Calendario;