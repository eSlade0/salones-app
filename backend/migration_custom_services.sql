-- Add columns to support custom services for specific salons
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS salon_id INTEGER REFERENCES salones(id) ON DELETE CASCADE;
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS es_personalizado BOOLEAN DEFAULT FALSE;

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_servicios_salon_id ON servicios(salon_id);
