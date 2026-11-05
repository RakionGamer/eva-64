// backend/routes/metrics.js
import express from 'express';
import { db } from '../database/db.js';

const router = express.Router();

// Obtener métricas consolidadas para el Panel Docente
router.get('/docente', async (req, res) => {
  try {
    const metricas = await db.getMetricasDocente();
    res.json({
      success: true,
      data: metricas,
      totalAlumnosMonitoreados: metricas.length,
      motorBD: 'SQLite 3 Relational Engine'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
