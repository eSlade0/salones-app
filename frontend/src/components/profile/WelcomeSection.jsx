import React from 'react';

const WelcomeSection = ({ userName }) => {
  // Extraer solo el primer nombre
  const firstName = userName ? userName.split(' ')[0] : 'Usuario';
  
  return (
    <div className="mb-8 bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-lg p-6 border border-emerald-200">
      <h1 className="text-3xl font-bold text-emerald-800 mb-2">
        ¡Hola, {firstName}! 👋
      </h1>
      <p className="text-emerald-700">
        Bienvenido a tu panel personal. Aquí podrás gestionar todas tus reservas y actividades cuando empieces a usarlas.
      </p>
    </div>
  );
};

export default WelcomeSection;