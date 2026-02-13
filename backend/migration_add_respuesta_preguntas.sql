-- Agregar columna de respuesta a la tabla preguntas_usuarios
ALTER TABLE preguntas_usuarios 
ADD COLUMN respuesta TEXT,
ADD COLUMN respondido_en TIMESTAMP,
ADD COLUMN respondido_por INTEGER REFERENCES usuarios(usuario_id);

-- Índice para mejorar performance en búsquedas por estado
CREATE INDEX IF NOT EXISTS idx_preguntas_usuarios_respondido_en ON preguntas_usuarios(respondido_en);

COMMENT ON COLUMN preguntas_usuarios.respuesta IS 'Respuesta del administrador a la pregunta del usuario';
COMMENT ON COLUMN preguntas_usuarios.respondido_en IS 'Fecha y hora en que se respondió la pregunta';
COMMENT ON COLUMN preguntas_usuarios.respondido_por IS 'ID del administrador que respondió la pregunta';
