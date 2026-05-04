import fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import fastifyCors from '@fastify/cors';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;

// Подключение к PostgreSQL
const pool = new Pool({
  user: 'postgres',
  password: 'password',
  host: 'localhost',
  port: 5432,
  database: 'userdb',
});

// Создание таблицы, если её нет
const initDB = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      age INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('Database initialized');
}

const app = fastify({ logger: true });


await app.register(fastifyCors);
await app.register(fastifyStatic, {
  root: path.join(__dirname, 'public'),
  prefix: '/',
})


app.get('/api/users', async (request, reply) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY id');
    return result.rows;
  } catch (err) {
    reply.status(500).send({ error: err.message });
  }
})

app.post('/api/users', async (request, reply) => {
  const { name, email, age } = request.body;
  
  if (!name || !email) {
    return reply.status(400).send({ error: 'Name and email are required' });
  }
  
  try {
    const result = await pool.query(
      'INSERT INTO users (name, email, age) VALUES ($1, $2, $3) RETURNING *',
      [name, email, age || null]
    );
    return result.rows[0];
  } catch (err) {
    if (err.code === '23505') { 
      violation
      reply.status(409).send({ error: 'Email already exists' });
    } else {
      reply.status(500).send({ error: err.message });
    }
  }
})


app.setNotFoundHandler(async (request, reply) => {
  const html = await require('fs').promises.readFile(
    path.join(__dirname, 'public', 'index.html'),
    'utf-8'
  )
  reply.type('text/html').send(html)
})

const start = async () => {
  await initDB()
  try {
    await app.listen({ port: 3000, host: '0.0.0.0' });
    console.log('Server running at http://localhost:3000')
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()