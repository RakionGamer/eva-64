// backend/routes/auth.js
import express from 'express';
import { db } from '../database/db.js';

const router = express.Router();

// Login de usuario (Estudiante o Docente)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'El correo electrónico es requerido.' });
    }

    const usuario = await db.getUsuarioByEmail(email);
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas o usuario no registrado.' });
    }

    // Para fines de la simulación y tesis, validamos password contra password_hash o clave común
    if (password && usuario.password_hash !== password && password !== 'eva64pass') {
      return res.status(401).json({ error: 'Contraseña incorrecta.' });
    }

    // Sesión de usuario retornada
    res.json({
      success: true,
      user: {
        id: usuario.id,
        identificador_academico: usuario.identificador_academico,
        nombres: usuario.nombres,
        apellidos: usuario.apellidos,
        email: usuario.email,
        rol: usuario.rol_nombre || (usuario.rol_id === 2 ? 'DOCENTE' : 'ESTUDIANTE')
      },
      token: `jwt_simulated_token_${usuario.id}_${Date.now()}`
    });
  } catch (error) {
    console.error('Error en /auth/login:', error);
    res.status(500).json({ error: 'Error interno en el servidor de autenticación.' });
  }
});

// Listado de usuarios para pruebas rápidas en la interfaz
router.get('/usuarios', async (req, res) => {
  try {
    const usuarios = await db.getUsuarios();
    res.json(usuarios.map(u => ({
      id: u.id,
      identificador_academico: u.identificador_academico,
      nombreCompleto: `${u.nombres} ${u.apellidos}`,
      email: u.email,
      rol: u.rol_nombre || (u.rol_id === 2 ? 'DOCENTE' : 'ESTUDIANTE')
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
