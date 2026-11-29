// backend/server.js
// Servidor Express Unificado para EVA 64 (API RESTful + Frontend 3D + SQLite 3)

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { initDatabase, db } from './database/db.js';

import authRoutes from './routes/auth.js';
import assemblyRoutes from './routes/assembly.js';
import diagnosticsRoutes from './routes/diagnostics.js';
import metricsRoutes from './routes/metrics.js';
import aiRoutes from './routes/ai.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors());
app.use(express.json());

// Logging de peticiones para auditoría
app.use((req, res, next) => {
  console.log(`[API ${req.method}] ${req.url} - ${new Date().toLocaleTimeString()}`);
  next();
});

// Rutas de la API RESTful
app.use('/api/auth', authRoutes);
app.use('/api/ensamble', assemblyRoutes);
app.use('/api/diagnostico', diagnosticsRoutes);
app.use('/api/metricas', metricsRoutes);
app.use('/api/ai', aiRoutes);

// Endpoint de Salud
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'EVA 64 - API RESTful Unificada',
    database: 'SQLite 3 Relational Engine (eva64.sqlite)',
    timestamp: new Date().toISOString()
  });
});

// Servir frontend compilado en modo producción / unificado
const frontendDistPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));

  // SPA Fallback para rutas de frontend
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    const indexPath = path.join(frontendDistPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    next();
  });
}

// Arranque del Servidor
export async function bootstrap(port = PORT) {
  await initDatabase();
  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`====================================================`);
      console.log(`🚀 EVA 64 Servidor Unificado en http://localhost:${port}`);
      console.log(`💾 Base de Datos: SQLite 3 nativa (eva64.sqlite)`);
      console.log(`📡 Endpoints API: /api/auth, /api/ensamble, /api/diagnostico, /api/metricas`);
      if (fs.existsSync(frontendDistPath)) {
        console.log(`🌐 Frontend 3D: Servido directamente en http://localhost:${port}`);
      }
      console.log(`====================================================`);
      resolve(server);
    });
  });
}

// Ejecutar si es el módulo principal
if (process.argv[1] === __filename) {
  bootstrap();
}

export default app;
