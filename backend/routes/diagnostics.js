// backend/routes/diagnostics.js
import express from 'express';
import { db } from '../database/db.js';

const router = express.Router();

// Catálogo de averías y escenarios de diagnóstico
router.get('/escenarios', async (req, res) => {
  try {
    const escenarios = await db.getEscenariosDiagnostico();
    res.json(escenarios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Guardar resultado de una resolución de avería
router.post('/registrar-resultado', async (req, res) => {
  try {
    const {
      usuario_id,
      escenario_id,
      estado,
      tiempo_resolucion_segundos,
      intentos_fallidos,
      pistas_usadas,
      herramientas_empleadas,
      puntaje_obtenido,
      calificacion_estrellas
    } = req.body;

    const result = await db.registrarSesionDiagnostico({
      usuario_id: Number(usuario_id || 1),
      escenario_id: Number(escenario_id || 1),
      estado: estado || 'EXITO',
      tiempo_resolucion_segundos: Number(tiempo_resolucion_segundos || 0),
      intentos_fallidos: Number(intentos_fallidos || 0),
      pistas_usadas: Number(pistas_usadas || 0),
      herramientas_empleadas: herramientas_empleadas || [],
      puntaje_obtenido: Number(puntaje_obtenido || 0),
      calificacion_estrellas: Number(calificacion_estrellas || 1)
    });

    res.json({
      success: true,
      data: result,
      message: 'Diagnóstico guardado en la base de datos relacional.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
