import React from 'react';

const EmptyState = ({ icon: Icon, title, description }) => {
  return (
    <div className="text-center py-12 bg-emerald-50 rounded-lg border border-emerald-100">
      <div className="p-3 bg-emerald-100 rounded-full w-fit mx-auto mb-4">
        <Icon className="w-12 h-12 text-emerald-600" />
      </div>
      <h3 className="text-lg font-medium text-emerald-800 mb-2">{title}</h3>
      <p className="text-emerald-700">{description}</p>
    </div>
  );
};

export default EmptyState;