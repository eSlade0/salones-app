import { pool } from './src/db.js';

async function runMigration() {
    try {
        console.log('🔄 Ejecutando migración de descuentos...');
        await pool.query(`
      ALTER TABLE salones ADD COLUMN IF NOT EXISTS descuento_porcentaje INTEGER DEFAULT 0;
      ALTER TABLE salones ADD COLUMN IF NOT EXISTS descuento_motivo VARCHAR(255) DEFAULT NULL;
      ALTER TABLE salones ADD COLUMN IF NOT EXISTS descuento_activo BOOLEAN DEFAULT FALSE;
    `);
        console.log('✅ Migración ejecutada exitosamente');

        const result = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'salones' 
      AND column_name IN ('descuento_porcentaje', 'descuento_motivo', 'descuento_activo')
    `);
        console.log('📋 Columnas de descuento:', result.rows);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error en migración:', error);
        process.exit(1);
    }
}

runMigration();
