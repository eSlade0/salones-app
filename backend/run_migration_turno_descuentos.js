import { pool } from './src/db.js';

async function runMigration() {
    try {
        console.log('🔄 Creando tabla turno_descuentos...');
        await pool.query(`
      CREATE TABLE IF NOT EXISTS turno_descuentos (
        id SERIAL PRIMARY KEY,
        turno_id INTEGER NOT NULL REFERENCES turnos_salon(id) ON DELETE CASCADE,
        salon_id INTEGER NOT NULL REFERENCES salones(id) ON DELETE CASCADE,
        porcentaje INTEGER NOT NULL CHECK (porcentaje BETWEEN 1 AND 99),
        motivo VARCHAR(255),
        fechas DATE[] NOT NULL,
        activo BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
        console.log('✅ Tabla turno_descuentos creada exitosamente');

        const result = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'turno_descuentos'
      ORDER BY ordinal_position
    `);
        console.log('📋 Columnas:', result.rows);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error en migración:', error);
        process.exit(1);
    }
}

runMigration();
