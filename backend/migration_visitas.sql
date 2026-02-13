-- Tabla para registrar visitas a los salones
CREATE TABLE IF NOT EXISTS salon_visitas (
  id SERIAL PRIMARY KEY,
  salon_id INTEGER NOT NULL REFERENCES salones(id) ON DELETE CASCADE,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar el rendimiento de las consultas de estadísticas
CREATE INDEX IF NOT EXISTS idx_salon_visitas_salon_id ON salon_visitas(salon_id);
CREATE INDEX IF NOT EXISTS idx_salon_visitas_created_at ON salon_visitas(created_at);
