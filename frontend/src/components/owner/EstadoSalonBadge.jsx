import React from 'react';
import { Clock, CheckCircle, XCircle, AlertCircle, Eye } from 'lucide-react';

const EstadoSalonBadge = ({ estado, className = '', size = 'md' }) => {
  const configs = {
    pendiente: {
      icon: Clock,
      label: 'Pendiente de Aprobación',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-800',
      borderColor: 'border-yellow-200',
      iconColor: 'text-yellow-600'
    },
    aprobado: {
      icon: CheckCircle,
      label: 'Aprobado',
      bgColor: 'bg-green-100',
      textColor: 'text-green-800',
      borderColor: 'border-green-200',
      iconColor: 'text-green-600'
    },
    rechazado: {
      icon: XCircle,
      label: 'Rechazado',
      bgColor: 'bg-red-100',
      textColor: 'text-red-800',
      borderColor: 'border-red-200',
      iconColor: 'text-red-600'
    },
    requiere_cambios: {
      icon: AlertCircle,
      label: 'Requiere Cambios',
      bgColor: 'bg-orange-100',
      textColor: 'text-orange-800',
      borderColor: 'border-orange-200',
      iconColor: 'text-orange-600'
    },
    en_revision: {
      icon: Eye,
      label: 'En Revisión',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-800',
      borderColor: 'border-blue-200',
      iconColor: 'text-blue-600'
    }
  };

  const config = configs[estado] || configs.pendiente;
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <span
      className={`inline-flex items-center space-x-1.5 rounded-full border font-medium ${config.bgColor} ${config.textColor} ${config.borderColor} ${sizeClasses[size]} ${className}`}
    >
      <Icon className={`${iconSizes[size]} ${config.iconColor}`} />
      <span>{config.label}</span>
    </span>
  );
};

export default EstadoSalonBadge;
