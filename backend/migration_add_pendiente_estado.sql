-- Migración para agregar 'pendiente' al CHECK de estados de reservas
-- Esto permite el flujo de reservas manuales que requieren aprobación del propietario

-- Paso 1: Eliminar la restricción actual
ALTER TABLE reservas DROP CONSTRAINT IF EXISTS reservas_estado_check;

-- Paso 2: Crear la nueva restricción con 'pendiente' incluido
ALTER TABLE reservas 
ADD CONSTRAINT reservas_estado_check 
CHECK (estado IN (
  'pendiente',              -- 🆕 NUEVO: Para reservas manuales esperando aprobación
  'pendiente_confirmacion', 
  'pendiente_pago', 
  'confirmada', 
  'sena_pagada',
  'cancelada', 
  'completada', 
  'expirada', 
  'pago_fallido'
));

-- Verificar la restricción
SELECT constraint_name, check_clause 
FROM information_schema.check_constraints 
WHERE constraint_name = 'reservas_estado_check';

COMMENT ON CONSTRAINT reservas_estado_check ON reservas IS 
'Estados permitidos para reservas: pendiente (modo manual), pendiente_confirmacion, pendiente_pago, confirmada, sena_pagada, cancelada, completada, expirada, pago_fallido';
