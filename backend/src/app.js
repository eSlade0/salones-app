import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRouter from './routes/auth.routes.js';
import { pool } from './db.js';
import salonesRouter from './routes/salones.routes.js';
import path from 'path';
import uploadRoutes from './routes/upload.routes.js';
import reservasRoutes from './routes/reservas.routes.js';
import favoritosRoutes from './routes/favoritos.routes.js';
import resenasRoutes from './routes/resenas.routes.js';
import estadisticasRoutes from './routes/estadisticas.routes.js';
import pagosRoutes from './routes/pagos.routes.js';
import serviciosRoutes from './routes/servicios.routes.js';
import diasBloqueadosRoutes from './routes/diasBloqueados.routes.js';
import mensajesRoutes from './routes/mensajes.routes.js';
import adminRoutes from './routes/admin.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import reportesRoutes from './routes/reportes.routes.js';
import faqsRoutes from './routes/faqs.routes.js';
import preguntasUsuariosRoutes from './routes/preguntasUsuarios.routes.js';
import descuentosRoutes from './routes/descuentos.routes.js';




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
app.use('/api/salones', descuentosRoutes); // ANTES de salonesRouter para evitar conflicto con /:id
app.use('/api/salones', salonesRouter);
app.use('/api/servicios', serviciosRoutes);
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/api', uploadRoutes);
app.use('/api/reservas', reservasRoutes);
app.use('/api/favoritos', favoritosRoutes);
app.use('/api/resenas', resenasRoutes);
app.use('/api/estadisticas', estadisticasRoutes);
app.use('/api/pagos', pagosRoutes);
app.use('/api/dias-bloqueados', diasBloqueadosRoutes);
app.use('/api/mensajes', mensajesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/faqs', faqsRoutes);
app.use('/api/preguntas-usuarios', preguntasUsuariosRoutes);



export default app;