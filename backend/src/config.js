import 'dotenv/config';


export const PORT = process.env.PORT ?? 4000;


export const DB_CONFIG = {
connectionString: process.env.DATABASE_URL,
ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false,
host: process.env.PGHOST,
port: Number(process.env.PGPORT ?? 5432),
user: process.env.PGUSER,
password: process.env.PGPASSWORD,
database: process.env.PGDATABASE,
};