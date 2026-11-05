// backend/database/db.js
// Capa de Abstracción y Persistencia Relacional sobre SQLite 3 para EVA 64
// Con auto-migración, integridad referencial y alto rendimiento (WAL mode)

import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  SQLITE_SCHEMA,
  SEED_ROLES,
  SEED_USUARIOS,
  SEED_MODULOS,
  SEED_PASOS_ENSAMBLE,
  SEED_ESCENARIOS_DIAGNOSTICO,
  SEED_SESIONES_ENSAMBLE,
  SEED_SESIONES_DIAGNOSTICO
} from './sqliteSchema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getDbPath() {
  if (process.env.DB_FILE) return process.env.DB_FILE;
  if (process.env.VERCEL) {
    const tmpPath = path.join('/tmp', 'eva64.sqlite');
    const sourcePath = path.join(__dirname, 'eva64.sqlite');
    if (!fs.existsSync(tmpPath) && fs.existsSync(sourcePath)) {
      try {
        fs.copyFileSync(sourcePath, tmpPath);
        console.log('[EVA64 SQLite] Base de datos clonada exitosamente a /tmp para entorno Serverless.');
      } catch (err) {
        console.warn('[EVA64 SQLite] No se pudo clonar a /tmp:', err);
      }
    }
    return fs.existsSync(tmpPath) ? tmpPath : sourcePath;
  }
  return path.join(__dirname, 'eva64.sqlite');
}

let sqliteDb = null;

// Helpers con Promesas nativas
function queryAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    sqliteDb.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

function queryGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    sqliteDb.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row || null);
    });
  });
}

function queryRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    sqliteDb.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function queryExec(sql) {
  return new Promise((resolve, reject) => {
    sqliteDb.exec(sql, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

// Inicialización de la Base de Datos SQLite
export async function initDatabase() {
  if (sqliteDb) return;

  const activeDbPath = getDbPath();

  return new Promise((resolve, reject) => {
    sqliteDb = new sqlite3.Database(activeDbPath, async (err) => {
      if (err) {
        console.error('[EVA64 SQLite Error] No se pudo abrir la base de datos:', err);
        return reject(err);
      }

      try {
        // 1. Configuración de rendimiento y claves foráneas
        await queryExec('PRAGMA journal_mode = WAL;');
        await queryExec('PRAGMA foreign_keys = ON;');

        // 2. Creación del esquema relacional
        await queryExec(SQLITE_SCHEMA);

        // 3. Verificación de existencia de datos semilla
        const countUsers = await queryGet('SELECT COUNT(*) AS total FROM usuarios;');
        if (countUsers.total === 0) {
          console.log('[EVA64 SQLite] Sembrando datos iniciales en SQLite...');
          await seedInitialData();
          console.log('[EVA64 SQLite] Datos semilla cargados con éxito.');
        }

        console.log(`[EVA64 SQLite] Base de datos conectada exitosamente: ${activeDbPath}`);
        resolve();
      } catch (setupError) {
        console.error('[EVA64 SQLite] Error durante la inicialización del esquema:', setupError);
        reject(setupError);
      }
    });
  });
}

// Sembrado de Datos Iniciales
async function seedInitialData() {
  // Roles
  for (const r of SEED_ROLES) {
    await queryRun(
      'INSERT OR IGNORE INTO roles (id, nombre, descripcion) VALUES (?, ?, ?)',
      [r.id, r.nombre, r.descripcion]
    );
  }

  // Usuarios
  for (const u of SEED_USUARIOS) {
    await queryRun(
      'INSERT OR IGNORE INTO usuarios (id, rol_id, identificador_academico, nombres, apellidos, email, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [u.id, u.rol_id, u.identificador_academico, u.nombres, u.apellidos, u.email, u.password_hash]
    );
  }

  // Módulos
  for (const m of SEED_MODULOS) {
    await queryRun(
      'INSERT OR IGNORE INTO modulos (id, codigo, titulo, descripcion, orden) VALUES (?, ?, ?, ?, ?)',
      [m.id, m.codigo, m.titulo, m.descripcion, m.orden]
    );
  }

  // Pasos de Ensamble
  for (const p of SEED_PASOS_ENSAMBLE) {
    await queryRun(
      `INSERT OR IGNORE INTO pasos_ensamble 
       (id, modulo_id, orden_secuencia, codigo_componente, nombre, instruccion, snap_transform_target, tolerancias_validacion, pistas_pedagogicas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.id, p.modulo_id, p.orden_secuencia, p.codigo_componente, p.nombre, p.instruccion, p.snap_transform_target, p.tolerancias_validacion, p.pistas_pedagogicas]
    );
  }

  // Escenarios de Diagnóstico
  for (const e of SEED_ESCENARIOS_DIAGNOSTICO) {
    await queryRun(
      `INSERT OR IGNORE INTO escenarios_diagnostico 
       (id, modulo_id, codigo, titulo, severidad, sintoma_visible, beep_code, estado_hardware_inicial, solucion_esperada, tiempo_limite_segundos)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [e.id, e.modulo_id, e.codigo, e.titulo, e.severidad, e.sintoma_visible, e.beep_code, e.estado_hardware_inicial, e.solucion_esperada, e.tiempo_limite_segundos]
    );
  }

  // Sesiones de Demostración
  for (const se of SEED_SESIONES_ENSAMBLE) {
    await queryRun(
      `INSERT OR IGNORE INTO sesiones_ensamble 
       (id, usuario_id, estado, tiempo_total_segundos, total_intentos_fallidos, total_pistas_usadas, puntaje_final, calificacion_estrellas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [se.id, se.usuario_id, se.estado, se.tiempo_total_segundos, se.total_intentos_fallidos, se.total_pistas_usadas, se.puntaje_final, se.calificacion_estrellas]
    );
  }

  for (const sd of SEED_SESIONES_DIAGNOSTICO) {
    await queryRun(
      `INSERT OR IGNORE INTO sesiones_diagnostico 
       (id, usuario_id, escenario_id, estado, tiempo_resolucion_segundos, intentos_fallidos, pistas_usadas, puntaje_obtenido, calificacion_estrellas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [sd.id, sd.usuario_id, sd.escenario_id, sd.estado, sd.tiempo_resolucion_segundos, sd.intentos_fallidos, sd.pistas_usadas, sd.puntaje_obtenido, sd.calificacion_estrellas]
    );
  }
}

// Métodos de Dominio de la Aplicación
export const db = {
  isUsingSQLite: () => true,
  isUsingMySQL: () => false,

  async getUsuarios() {
    return queryAll(`
      SELECT u.id, u.rol_id, u.identificador_academico, u.nombres, u.apellidos, u.email, r.nombre AS rol_nombre
      FROM usuarios u
      JOIN roles r ON u.rol_id = r.id
      ORDER BY u.id ASC
    `);
  },

  async getUsuarioByEmail(identifierOrEmail) {
    const clean = (identifierOrEmail || '').trim().toLowerCase();
    return queryGet(`
      SELECT u.*, r.nombre AS rol_nombre
      FROM usuarios u
      JOIN roles r ON u.rol_id = r.id
      WHERE LOWER(u.email) = ? OR LOWER(u.identificador_academico) = ?
    `, [clean, clean]);
  },

  async getPasosEnsamble() {
    const rows = await queryAll('SELECT * FROM pasos_ensamble ORDER BY orden_secuencia ASC');
    return rows.map(r => ({
      ...r,
      snap_transform_target: typeof r.snap_transform_target === 'string' ? JSON.parse(r.snap_transform_target) : r.snap_transform_target,
      tolerancias_validacion: typeof r.tolerancias_validacion === 'string' ? JSON.parse(r.tolerancias_validacion) : r.tolerancias_validacion,
      pistas_pedagogicas: typeof r.pistas_pedagogicas === 'string' ? JSON.parse(r.pistas_pedagogicas) : r.pistas_pedagogicas
    }));
  },

  async getEscenariosDiagnostico() {
    const rows = await queryAll('SELECT * FROM escenarios_diagnostico ORDER BY id ASC');
    return rows.map(r => ({
      ...r,
      estado_hardware_inicial: typeof r.estado_hardware_inicial === 'string' ? JSON.parse(r.estado_hardware_inicial) : r.estado_hardware_inicial,
      solucion_esperada: typeof r.solucion_esperada === 'string' ? JSON.parse(r.solucion_esperada) : r.solucion_esperada
    }));
  },

  async crearSesionEnsamble({ usuario_id }) {
    const res = await queryRun(
      "INSERT INTO sesiones_ensamble (usuario_id, estado, fecha_inicio) VALUES (?, 'EN_PROGRESO', datetime('now'))",
      [usuario_id]
    );
    return { id: res.lastID, usuario_id, estado: 'EN_PROGRESO' };
  },

  async finalizarSesionEnsamble({ id, tiempoTotal, intentosFallidos, pistasUsadas, puntaje, estrellas }) {
    await queryRun(`
      UPDATE sesiones_ensamble 
      SET estado = 'COMPLETADO',
          tiempo_total_segundos = ?,
          total_intentos_fallidos = ?,
          total_pistas_usadas = ?,
          puntaje_final = ?,
          calificacion_estrellas = ?,
          fecha_fin = datetime('now')
      WHERE id = ?
    `, [tiempoTotal, intentosFallidos, pistasUsadas, puntaje, estrellas, id]);
    return { success: true };
  },

  async registrarSesionDiagnostico({ usuario_id, escenario_id, estado, tiempo_resolucion_segundos, intentos_fallidos, pistas_usadas, herramientas_empleadas, puntaje_obtenido, calificacion_estrellas }) {
    const toolsJson = JSON.stringify(herramientas_empleadas || []);
    const res = await queryRun(`
      INSERT INTO sesiones_diagnostico 
      (usuario_id, escenario_id, estado, tiempo_resolucion_segundos, intentos_fallidos, pistas_usadas, herramientas_empleadas, puntaje_obtenido, calificacion_estrellas, fecha_inicio, fecha_fin)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `, [usuario_id, escenario_id, estado, tiempo_resolucion_segundos, intentos_fallidos, pistas_usadas, toolsJson, puntaje_obtenido, calificacion_estrellas]);
    return { id: res.lastID, success: true };
  },

  async getMetricasDocente() {
    return queryAll('SELECT * FROM vista_monitoreo_docente');
  }
};
