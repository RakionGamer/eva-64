// backend/routes/assembly.js
import express from 'express';
import { db } from '../database/db.js';

const router = express.Router();

// Obtener la secuencia obligatoria de pasos de ensamble
router.get('/pasos', async (req, res) => {
  try {
    const pasos = await db.getPasosEnsamble();
    res.json(pasos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Iniciar una nueva sesión de ensamble para un estudiante
router.post('/iniciar-sesion', async (req, res) => {
  try {
    const { usuario_id } = req.body;
    if (!usuario_id) {
      return res.status(400).json({ error: 'usuario_id es obligatorio.' });
    }

    const session = await db.crearSesionEnsamble({ usuario_id: Number(usuario_id) });
    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Finalizar la sesión y almacenar la telemetría evaluada (estrellas y puntaje)
router.post('/finalizar-sesion', async (req, res) => {
  try {
    const { sessionId, tiempoTotal, intentosFallidos, pistasUsadas, puntaje, estrellas } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId es obligatorio.' });
    }

    await db.finalizarSesionEnsamble({
      id: sessionId,
      tiempoTotal: Number(tiempoTotal || 0),
      intentosFallidos: Number(intentosFallidos || 0),
      pistasUsadas: Number(pistasUsadas || 0),
      puntaje: Number(puntaje || 0),
      estrellas: Number(estrellas || 1)
    });

    res.json({
      success: true,
      message: 'Métricas de ensamble registradas satisfactoriamente en la base de datos.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
