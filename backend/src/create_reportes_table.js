
import { pool } from './db.js';

const createReportesTable = async () => {
    try {
        const query = `
      CREATE TABLE IF NOT EXISTS reportes (
        id SERIAL PRIMARY KEY,
        reportante_id INTEGER REFERENCES usuarios(usuario_id),
        reportado_id INTEGER REFERENCES usuarios(usuario_id),
        conversacion_id INTEGER REFERENCES conversaciones(id),
        motivo VARCHAR(255) NOT NULL,
        descripcion TEXT,
        estado VARCHAR(50) DEFAULT 'pendiente',
        prioridad VARCHAR(50) DEFAULT 'media',
        resolucion TEXT,
        accion_tomada VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
        await pool.query(query);
        console.log('Tabla reportes creada exitosamente');
    } catch (error) {
        console.error('Error al crear la tabla reportes:', error);
    } finally {
        await pool.end();
    }
};

createReportesTable();
