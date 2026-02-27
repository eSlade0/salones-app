-- Migration: Add notification preferences to propietarios table
-- Date: 2026-02-14
-- Description: Add columns to store email notification preferences for owners

ALTER TABLE propietarios 
ADD COLUMN IF NOT EXISTS notif_reservas BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS notif_mensajes BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS notif_cambios BOOLEAN DEFAULT TRUE;

-- Set default values for existing records
UPDATE propietarios 
SET notif_reservas = TRUE, 
    notif_mensajes = TRUE, 
    notif_cambios = TRUE
WHERE notif_reservas IS NULL;
