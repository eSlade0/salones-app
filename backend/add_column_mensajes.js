
import { pool } from './src/db.js';

const migrate = async () => {
    try {
        await pool.query(`
      ALTER TABLE reportes 
      ADD COLUMN IF NOT EXISTS mensajes_reportados JSONB;
    `);
        console.log('Columna mensajes_reportados agregada con éxito');
    } catch (error) {
        console.error('Error al agregar columna:', error);
    } finally {
        await pool.end();
    }
};

migrate();
