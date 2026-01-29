-- Insertar servicios por defecto si no existen

-- Verificar si ya hay servicios
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM servicios LIMIT 1) THEN
    -- Insertar servicios básicos para salones de eventos
    INSERT INTO servicios (nombre, descripcion, icono, created_at) VALUES
    ('Catering', 'Servicio de comida y bebida para eventos', 'FaUtensils', NOW()),
    ('Fotografía', 'Servicio profesional de fotografía para eventos', 'FaCamera', NOW()),
    ('Decoración', 'Decoración temática y ambientación del salón', 'FaPaintBrush', NOW()),
    ('Música y DJ', 'Servicio de música en vivo o DJ profesional', 'FaMusic', NOW()),
    ('WiFi', 'Conexión a internet de alta velocidad', 'FaWifi', NOW()),
    ('Estacionamiento', 'Espacio de estacionamiento para invitados', 'FaParking', NOW()),
    ('Aire Acondicionado', 'Sistema de climatización', 'FaSnowflake', NOW()),
    ('Iluminación', 'Sistema de iluminación profesional', 'FaLightbulb', NOW()),
    ('Sonido', 'Equipo de sonido profesional', 'FaVolumeUp', NOW());
    
    RAISE NOTICE 'Servicios por defecto insertados correctamente';
  ELSE
    RAISE NOTICE 'Ya existen servicios en la base de datos';
  END IF;
END $$;
