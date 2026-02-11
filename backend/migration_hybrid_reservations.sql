-- Migration: Hybrid Manual Reservation System
-- Allows owner to create reservations for both registered users and external clients

-- Add tipo_cliente field to distinguish between registered users and external clients
ALTER TABLE reservas 
ADD COLUMN tipo_cliente VARCHAR(20) 
DEFAULT 'usuario_registrado'
CHECK (tipo_cliente IN ('usuario_registrado', 'cliente_externo'));

-- Make usuario_id nullable (for external clients)
ALTER TABLE reservas 
ALTER COLUMN usuario_id DROP NOT NULL;

-- Add manual client contact fields (only used when tipo_cliente = 'cliente_externo')
ALTER TABLE reservas 
ADD COLUMN cliente_nombre_manual VARCHAR(255),
ADD COLUMN cliente_email_manual VARCHAR(255),
ADD COLUMN cliente_telefono_manual VARCHAR(50);

-- Add constraint: either usuario_id OR manual fields must be filled
ALTER TABLE reservas 
ADD CONSTRAINT check_cliente_data 
CHECK (
  (tipo_cliente = 'usuario_registrado' AND usuario_id IS NOT NULL) 
  OR 
  (tipo_cliente = 'cliente_externo' AND cliente_nombre_manual IS NOT NULL)
);

-- Add comment for documentation
COMMENT ON COLUMN reservas.tipo_cliente IS 'Tipo de cliente: usuario_registrado (cuenta en plataforma) o cliente_externo (datos manuales)';
COMMENT ON COLUMN reservas.cliente_nombre_manual IS 'Nombre del cliente externo (solo para tipo_cliente=cliente_externo)';
COMMENT ON COLUMN reservas.cliente_email_manual IS 'Email del cliente externo (solo para tipo_cliente=cliente_externo)';
COMMENT ON COLUMN reservas.cliente_telefono_manual IS 'Teléfono del cliente externo (solo para tipo_cliente=cliente_externo)';

-- Verify changes
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'reservas' 
AND column_name IN ('tipo_cliente', 'usuario_id', 'cliente_nombre_manual', 'cliente_email_manual', 'cliente_telefono_manual')
ORDER BY ordinal_position;
