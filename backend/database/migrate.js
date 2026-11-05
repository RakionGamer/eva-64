// backend/database/migrate.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  console.log('[MIGRATION] Ejecutando migración de esquema y datos semilla en MySQL...');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8');

  console.log('[MIGRATION] Creando base de datos y tablas...');
  await conn.query(schemaSql);
  console.log('[MIGRATION] Tablas creadas con éxito.');

  console.log('[MIGRATION] Insertando datos semilla...');
  await conn.query(seedSql);
  console.log('[MIGRATION] Datos semilla insertados con éxito.');

  await conn.end();
  console.log('[MIGRATION] Migración completada exitosamente.');
}

runMigration().catch(err => {
  console.error('[MIGRATION ERROR]', err);
  process.exit(1);
});
