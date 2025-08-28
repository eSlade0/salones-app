import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import salonesRouter from './routes/salones.routes.js';
import { pool } from './db.js';

const app = express();

app.use(cors({
origin: [
'http://localhost:5173', // Vite
'http://localhost:3000', // CRA
],
credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());


// Healthcheck + Ping DB
app.get('/health', async (_req, res) => {
try {
const { rows } = await pool.query('SELECT 1 AS ok');
res.json({ status: 'ok', db: rows?.[0]?.ok === 1 });
} catch (err) {
res.status(500).json({ status: 'error', message: err.message });
}
});


app.use('/api/salones', salonesRouter);


export default app;