import { pool } from './src/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
    try {
        console.log('🚀 Ejecutando migración de preguntas de usuarios...');

        // Leer el archivo SQL
        const migrationPath = path.join(__dirname, 'migration_preguntas_usuarios.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

        // Ejecutar la migración
        await pool.query(migrationSQL);

        console.log('✅ Migración ejecutada exitosamente!');
        console.log('📊 Tabla preguntas_usuarios creada\n');

        // Verificar que la tabla fue creada
        const { rows } = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'preguntas_usuarios'
      ORDER BY ordinal_position
    `);

        console.log('Columnas de la tabla:');
        rows.forEach(col => {
            console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error ejecutando migración:', error.message);
        process.exit(1);
    }
}

runMigration();
