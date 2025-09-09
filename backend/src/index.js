import app from './app.js';
import { PORT } from './config.js';
import dotenv from "dotenv";
dotenv.config();


app.listen(PORT, () => {
console.log(`API escuchando en http://localhost:${PORT}`);
});