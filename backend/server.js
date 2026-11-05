// backend/server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase, db } from './database/db.js';

import authRoutes from './routes/auth.js';
import assemblyRoutes from './routes/assembly.js';
import diagnosticsRoutes from './routes/diagnostics.js';
import metricsRoutes from './routes/metrics.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors());
app.use(express.json());

// Logging de peticiones para auditoría
app.use((req, res, next) => {
  console.log(`[API ${req.method}] ${req.url} - ${new Date().toLocaleTimeString()}`);
  next();
});

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/ensamble', assemblyRoutes);
app.use('/api/diagnostico', diagnosticsRoutes);
app.use('/api/metricas', metricsRoutes);

// Endpoint de Salud
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'EVA 64 - API RESTful',
    database: db.isUsingMySQL() ? 'MySQL 8.0' : 'Embedded Memory DB (Active)',
    timestamp: new Date().toISOString()
  });
});

// Arranque
async function bootstrap() {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 EVA 64 Backend escuchando en http://localhost:${PORT}`);
    console.log(`📡 Endpoints disponibles en /api/auth, /api/ensamble, /api/diagnostico, /api/metricas`);
    console.log(`====================================================`);
  });
}

bootstrap();
