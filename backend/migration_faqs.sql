-- Migration: Sistema Dinámico de Preguntas Frecuentes
-- Crea tabla para gestionar FAQs desde el dashboard del administrador

CREATE TABLE IF NOT EXISTS preguntas_frecuentes (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  categoria VARCHAR(50) NOT NULL CHECK (categoria IN ('reservas', 'publicar', 'pagos', 'cuenta')),
  contenido TEXT,
  orden INTEGER DEFAULT 0,
  activa BOOLEAN DEFAULT true,
  detalles JSONB, -- Almacena estructuras complejas: details, sections, extra, bgClass
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar el rendimiento
CREATE INDEX idx_faqs_categoria ON preguntas_frecuentes(categoria);
CREATE INDEX idx_faqs_activa ON preguntas_frecuentes(activa);
CREATE INDEX idx_faqs_orden ON preguntas_frecuentes(orden);

-- Trigger para actualizar automáticamente actualizado_en
CREATE OR REPLACE FUNCTION actualizar_timestamp_faqs()
RETURNS TRIGGER AS $$
BEGIN
  NEW.actualizado_en = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_actualizar_faqs
BEFORE UPDATE ON preguntas_frecuentes
FOR EACH ROW
EXECUTE FUNCTION actualizar_timestamp_faqs();

-- Comentarios para documentación
COMMENT ON TABLE preguntas_frecuentes IS 'Tabla de preguntas frecuentes gestionable desde el dashboard del administrador';
COMMENT ON COLUMN preguntas_frecuentes.titulo IS 'Pregunta principal (título de la FAQ)';
COMMENT ON COLUMN preguntas_frecuentes.categoria IS 'Categoría: reservas, publicar, pagos, cuenta';
COMMENT ON COLUMN preguntas_frecuentes.contenido IS 'Texto de respuesta principal';
COMMENT ON COLUMN preguntas_frecuentes.orden IS 'Orden de visualización (menor = primero)';
COMMENT ON COLUMN preguntas_frecuentes.activa IS 'Si está activa se muestra en página pública';
COMMENT ON COLUMN preguntas_frecuentes.detalles IS 'Estructura JSON para details, sections, extra, bgClass, icon';

-- Verificar la creación de la tabla
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'preguntas_frecuentes'
ORDER BY ordinal_position;
