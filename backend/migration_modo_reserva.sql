-- Migration: Add modo_reserva to salones table
-- Date: 2026-02-06
-- Description: Add modo_reserva column to support automatic and manual reservation modes

-- Add modo_reserva column to salones table
ALTER TABLE salones 
ADD COLUMN IF NOT EXISTS modo_reserva VARCHAR(20) DEFAULT 'automatico' 
CHECK (modo_reserva IN ('automatico', 'manual'));

-- Add comment for clarity
COMMENT ON COLUMN salones.modo_reserva IS 'Modo de reserva: automatico (confirmación instantánea) o manual (requiere aprobación del propietario)';

-- Verify the column was added
SELECT column_name, data_type, column_default, is_nullable
FROM information_schema.columns 
WHERE table_name = 'salones' AND column_name = 'modo_reserva';

-- Show sample data
SELECT id, nombre, modo_reserva FROM salones LIMIT 5;
