import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRouter from './routes/auth.routes.js';
import { pool } from './db.js';
import salonesRouter from './routes/salones.routes.js'; // 🆕 Solo esta línea
import path from 'path';
import uploadRoutes from './routes/upload.routes.js';
import reservasRoutes from './routes/reservas.routes.js';

const app = express();

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
  ],
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());

// Healthcheck
app.get('/health', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT 1 AS ok');
    res.json({ status: 'ok', db: rows?.[0]?.ok === 1 });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// Rutas
app.use('/api/auth', authRouter);
app.use('/api/salones', salonesRouter); // 🆕 Solo esta línea
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/api/upload', uploadRoutes);
app.use('/api/reservas', reservasRoutes);
export default app;
