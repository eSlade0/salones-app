-- Tabla para almacenar días bloqueados por propietarios
CREATE TABLE IF NOT EXISTS salon_dias_bloqueados (
    id SERIAL PRIMARY KEY,
    salon_id INTEGER NOT NULL REFERENCES salones(id) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    motivo TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(salon_id, fecha)
);

-- Índice para mejorar performance en consultas por salón y fecha
CREATE INDEX IF NOT EXISTS idx_salon_dias_bloqueados_salon_fecha 
ON salon_dias_bloqueados(salon_id, fecha);

-- Comentarios para documentación
COMMENT ON TABLE salon_dias_bloqueados IS 'Días específicos bloqueados por propietarios para mantenimiento, refacciones, etc.';
COMMENT ON COLUMN salon_dias_bloqueados.salon_id IS 'ID del salón al que pertenece el día bloqueado';
COMMENT ON COLUMN salon_dias_bloqueados.fecha IS 'Fecha específica que está bloqueada';
COMMENT ON COLUMN salon_dias_bloqueados.motivo IS 'Motivo opcional del bloqueo (ej: mantenimiento, refacciones)';
