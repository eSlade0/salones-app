import React, { useState } from 'react';
import { 
  Search, User, Mail, Phone, Calendar, Clock, 
  Building2, Eye, UserX, Trash2
} from 'lucide-react';

const PropietariosAdmin = () => {
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroSalones, setFiltroSalones] = useState("Todos");
  const [ordenar, setOrdenar] = useState("nombre");
  const [modal, setModal] = useState(null);

  const propietarios = [
    { 
      id: 1, 
      nombre: "Carlos Mendoza", 
      email: "carlos@mail.com", 
      telefono: "+54 381 555-0123",
      salones: 3, 
      estado: "Activo",
      fechaRegistro: "15/03/2024",
      ultimoAcceso: "Hace 2 horas"
    },
    { 
      id: 2, 
      nombre: "Laura Gómez", 
      email: "laura@mail.com",
      telefono: "+54 381 555-0456", 
      salones: 1, 
      estado: "Inactivo",
      fechaRegistro: "22/01/2024",
      ultimoAcceso: "Hace 5 días"
    },
    { 
      id: 3, 
      nombre: "Federico Rivas", 
      email: "fede@mail.com",
      telefono: "+54 381 555-0789", 
      salones: 2, 
      estado: "Activo",
      fechaRegistro: "08/04/2024",
      ultimoAcceso: "Hace 30 min"
    },
    { 
      id: 4, 
      nombre: "Ana Martínez", 
      email: "ana@mail.com",
      telefono: "+54 381 555-0321", 
      salones: 5, 
      estado: "Activo",
      fechaRegistro: "10/02/2024",
      ultimoAcceso: "Hace 1 hora"
    },
    { 
      id: 5, 
      nombre: "Roberto Silva", 
      email: "roberto@mail.com",
      telefono: "+54 381 555-0654", 
      salones: 0, 
      estado: "Suspendido",
      fechaRegistro: "05/05/2024",
      ultimoAcceso: "Hace 2 semanas"
    },
  ];

  let filtrados = propietarios.filter((p) => {
    const matchBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                          p.email.toLowerCase().includes(busqueda.toLowerCase());
    const matchEstado = filtroEstado === "Todos" || p.estado === filtroEstado;
    const matchSalones = filtroSalones === "Todos" || 
                        (filtroSalones === "Sin salones" && p.salones === 0) ||
                        (filtroSalones === "1-2 salones" && p.salones >= 1 && p.salones <= 2) ||
                        (filtroSalones === "3+ salones" && p.salones >= 3);
    
    return matchBusqueda && matchEstado && matchSalones;
  });

  // Ordenamiento
  filtrados.sort((a, b) => {
    if (ordenar === "nombre") return a.nombre.localeCompare(b.nombre);
    if (ordenar === "salones") return b.salones - a.salones;
    if (ordenar === "estado") return a.estado.localeCompare(b.estado);
    if (ordenar === "recientes") return new Date(b.fechaRegistro.split('/').reverse().join('-')) - new Date(a.fechaRegistro.split('/').reverse().join('-'));
    return 0;
  });

  return (
    <div className="space-y-6">
      {/* Header con búsqueda y filtros */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Propietarios</h1>
          <div className="text-sm text-gray-500">
            Total: <span className="font-semibold text-gray-900">{filtrados.length}</span> propietarios
          </div>
        </div>

        {/* Barra de búsqueda y filtros */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          
          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option>Todos</option>
            <option>Activo</option>
            <option>Inactivo</option>
            <option>Suspendido</option>
          </select>

          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
            value={filtroSalones}
            onChange={(e) => setFiltroSalones(e.target.value)}
          >
            <option>Todos</option>
            <option>Sin salones</option>
            <option>1-2 salones</option>
            <option>3+ salones</option>
          </select>

          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
            value={ordenar}
            onChange={(e) => setOrdenar(e.target.value)}
          >
            <option value="nombre">Ordenar: A-Z</option>
            <option value="salones">Ordenar: Más salones</option>
            <option value="estado">Ordenar: Estado</option>
            <option value="recientes">Ordenar: Más recientes</option>
          </select>
        </div>
      </div>

      {/* Grid de propietarios */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtrados.map((p) => (
          <div key={p.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-green-400 to-green-600 p-3 rounded-full">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">{p.nombre}</h2>
                  <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full mt-1 ${
                    p.estado === "Activo" ? "bg-green-100 text-green-700" : 
                    p.estado === "Suspendido" ? "bg-red-100 text-red-700" :
                    "bg-gray-100 text-gray-700"
                  }`}>
                    {p.estado}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" /> {p.email}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-400" /> {p.telefono}
              </p>
              <p className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-gray-400" /> 
                <span className="font-medium text-gray-900">{p.salones}</span> salones
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" /> 
                Registro: {p.fechaRegistro}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" /> 
                {p.ultimoAcceso}
              </p>
            </div>

            {/* Acciones */}
            <div className="flex gap-2 pt-4 border-t">
              <button
                onClick={() => setModal({ tipo: "ver", propietario: p })}
                className="flex-1 py-2 px-3 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Eye className="w-4 h-4" /> Ver perfil
              </button>
              {p.estado !== "Suspendido" && (
                <button
                  onClick={() => setModal({ tipo: "suspender", propietario: p })}
                  className="py-2 px-3 rounded-lg bg-yellow-50 text-yellow-600 hover:bg-yellow-100 transition-colors"
                  title="Suspender"
                >
                  <UserX className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setModal({ tipo: "eliminar", propietario: p })}
                className="py-2 px-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtrados.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No se encontraron propietarios</p>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full">
            <h3 className="text-xl font-semibold mb-4 text-gray-900">
              {modal.tipo === "ver" && "Perfil del propietario"}
              {modal.tipo === "suspender" && "Suspender propietario"}
              {modal.tipo === "eliminar" && "Eliminar propietario"}
            </h3>
            
            {modal.tipo === "ver" && (
              <div className="space-y-3 text-sm">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-600">Nombre completo</p>
                  <p className="font-semibold text-gray-900">{modal.propietario.nombre}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-600">Email</p>
                  <p className="font-semibold text-gray-900">{modal.propietario.email}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-600">Teléfono</p>
                  <p className="font-semibold text-gray-900">{modal.propietario.telefono}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-600">Salones registrados</p>
                  <p className="font-semibold text-gray-900">{modal.propietario.salones} salones</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-600">Estado</p>
                  <p className="font-semibold text-gray-900">{modal.propietario.estado}</p>
                </div>
              </div>
            )}

            {modal.tipo === "suspender" && (
              <p className="text-gray-600 mb-6">
                ¿Estás seguro de suspender a <span className="font-semibold text-gray-900">{modal.propietario.nombre}</span>? 
                No podrá acceder al sistema hasta que se reactive su cuenta.
              </p>
            )}

            {modal.tipo === "eliminar" && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800 font-medium mb-2">⚠️ Acción irreversible</p>
                <p className="text-red-700 text-sm">
                  Se eliminará permanentemente a <span className="font-semibold">{modal.propietario.nombre}</span> y 
                  todos sus {modal.propietario.salones} salones asociados.
                </p>
              </div>
            )}
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setModal(null)}
                className="flex-1 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
              >
                Cancelar
              </button>
              {modal.tipo !== "ver" && (
                <button
                  onClick={() => setModal(null)}
                  className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${
                    modal.tipo === "eliminar"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-yellow-500 hover:bg-yellow-600"
                  }`}
                >
                  Confirmar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropietariosAdmin;