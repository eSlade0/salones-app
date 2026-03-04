import React from 'react';
import { Star, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from './EmptyState';
import { useMisResenas } from '../../hooks/useResenas';

const MisResenasTab = () => {
  const { misResenas, loading } = useMisResenas();

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!misResenas || misResenas.length === 0) {
    return (
      <EmptyState
        icon={Star}
        title="Mis Reseñas"
        description="Las reseñas que escribas sobre los salones aparecerán aquí."
      />
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Star className="w-6 h-6 text-emerald-600" />
        Mis Reseñas ({misResenas.length})
      </h2>
      
      <div className="grid gap-4 sm:grid-cols-1">
        {misResenas.map((resena) => (
          <div key={resena.id} className="bg-white border hover:border-emerald-200 rounded-xl p-5 hover:shadow-lg transition-all duration-300 group">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
              <div>
                <Link to={`/salones/${resena.salon_id}`} className="font-semibold text-lg text-emerald-700 hover:text-emerald-800 hover:underline transition-colors block mb-1">
                  {resena.salon_nombre}
                </Link>
                <div className="flex items-center text-sm text-gray-500">
                  <MapPin className="w-4 h-4 mr-1.5 text-emerald-500" />
                  {resena.salon_direccion}
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
                  <Star className="w-4 h-4 text-amber-400 fill-current" />
                  <span className="font-bold text-emerald-800">{resena.puntuacion}.0</span>
                </div>
                <span className="text-xs text-gray-400 font-medium bg-gray-50 px-2 py-1 rounded">
                  {new Date(resena.created_at).toLocaleDateString('es-AR', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                </span>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-gray-700 italic flex items-start gap-2">
                <span className="text-2xl leading-none text-emerald-200 font-serif">"</span>
                {resena.comentario || 'Sin comentario adicional.'}
                <span className="text-2xl leading-none text-emerald-200 font-serif self-end">"</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MisResenasTab;
