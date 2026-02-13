-- Tabla para vincular reservas con servicios adicionales seleccionados
CREATE TABLE IF NOT EXISTS reserva_servicios (
  id SERIAL PRIMARY KEY,
  reserva_id INTEGER NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
  servicio_id INTEGER NOT NULL REFERENCES servicios(id),
  precio_unitario DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_reserva_servicios_reserva_id ON reserva_servicios(reserva_id);
