-- Migración: Agregar campos de descuento a la tabla salones
ALTER TABLE salones ADD COLUMN IF NOT EXISTS descuento_porcentaje INTEGER DEFAULT 0;
ALTER TABLE salones ADD COLUMN IF NOT EXISTS descuento_motivo VARCHAR(255) DEFAULT NULL;
ALTER TABLE salones ADD COLUMN IF NOT EXISTS descuento_activo BOOLEAN DEFAULT FALSE;
