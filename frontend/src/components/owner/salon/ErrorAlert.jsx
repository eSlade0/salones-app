import React from 'react';
import { AlertCircle } from 'lucide-react';

const ErrorAlert = ({ message, onRetry }) => (
  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
    <div className="flex items-center">
      <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0" />
      <div className="flex-1">
        <p className="text-red-800">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-red-600 hover:text-red-700 font-medium ml-3 flex-shrink-0"
        >
          Reintentar
        </button>
      )}
    </div>
  </div>
);

export default ErrorAlert;