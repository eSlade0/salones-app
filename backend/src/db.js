import pkg from 'pg';
const { Pool } = pkg;
import { DB_CONFIG } from './config.js';


const pool = new Pool(
DB_CONFIG.connectionString
? { connectionString: DB_CONFIG.connectionString, ssl: DB_CONFIG.ssl }
: {
host: DB_CONFIG.host,
port: DB_CONFIG.port,
user: DB_CONFIG.user,
password: DB_CONFIG.password,
database: DB_CONFIG.database,
ssl: DB_CONFIG.ssl,
}
);


export { pool };