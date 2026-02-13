-- Migration: Sistema de Preguntas de Usuarios
-- Permite a usuarios registrados enviar preguntas que los administradores pueden gestionar

CREATE TABLE IF NOT EXISTS preguntas_usuarios (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  pregunta TEXT NOT NULL,
  estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'respondida')),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_preguntas_usuario_id ON preguntas_usuarios(usuario_id);
CREATE INDEX IF NOT EXISTS idx_preguntas_estado ON preguntas_usuarios(estado);
CREATE INDEX IF NOT EXISTS idx_preguntas_creado_en ON preguntas_usuarios(creado_en DESC);

-- Comentarios para documentación
COMMENT ON TABLE preguntas_usuarios IS 'Preguntas enviadas por usuarios autenticados';
COMMENT ON COLUMN preguntas_usuarios.usuario_id IS 'Usuario que envió la pregunta (FK a usuarios)';
COMMENT ON COLUMN preguntas_usuarios.pregunta IS 'Texto de la pregunta';
COMMENT ON COLUMN preguntas_usuarios.estado IS 'Estado: pendiente o respondida';
COMMENT ON COLUMN preguntas_usuarios.creado_en IS 'Fecha y hora de creación';

-- Verificar la creación de la tabla
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'preguntas_usuarios'
ORDER BY ordinal_position;
