// backend/database/migrate.js
// Script de Migración y Regeneración de la Base de Datos SQLite 3 para EVA 64

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase, db } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = process.env.DB_FILE || path.join(__dirname, 'eva64.sqlite');

async function runMigration() {
  console.log('=================================================================');
  console.log('       MIGRACIÓN DE BASE DE DATOS RELACIONAL SQLITE 3 (EVA 64)    ');
  console.log('=================================================================\n');

  console.log(`[MIGRATION] Destino SQLite: ${DB_PATH}`);
  await initDatabase();

  const usuarios = await db.getUsuarios();
  const pasos = await db.getPasosEnsamble();
  const escenarios = await db.getEscenariosDiagnostico();
  const metricas = await db.getMetricasDocente();

  console.log(`\n✔ Usuarios registrados: ${usuarios.length}`);
  console.log(`✔ Pasos de ensamble 3D: ${pasos.length}`);
  console.log(`✔ Escenarios de diagnóstico: ${escenarios.length}`);
  console.log(`✔ Registros analíticos docente: ${metricas.length}`);
  console.log('\n[MIGRATION] Base de datos SQLite 3 lista para operación en producción.\n');
  process.exit(0);
}

runMigration().catch((err) => {
  console.error('[MIGRATION ERROR]', err);
  process.exit(1);
});
