const { Pool } = require('pg');
require('dotenv').config();

// Crear pool de conexiones (más eficiente que conexiones individuales)
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  max: 20, // Máximo de conexiones simultáneas
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Probar la conexión
pool.on('connect', () => {
  console.log(' Conectado a PostgreSQL');
});

pool.on('error', (err) => {
  console.error(' Error inesperado en PostgreSQL:', err);
  process.exit(-1);
});

// Función helper para hacer consultas
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Query ejecutada:', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Error en query:', error);
    throw error;
  }
};

module.exports = {
  pool,
  query
};