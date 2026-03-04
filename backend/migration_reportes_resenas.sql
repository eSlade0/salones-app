-- Migration: Support for Review Reporting
ALTER TABLE reportes ADD COLUMN IF NOT EXISTS tipo_reporte VARCHAR(50) DEFAULT 'mensaje';
ALTER TABLE reportes ADD COLUMN IF NOT EXISTS resena_id INTEGER REFERENCES resenas(id) ON DELETE CASCADE;
ALTER TABLE reportes ALTER COLUMN conversacion_id DROP NOT NULL;
