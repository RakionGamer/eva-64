// frontend/src/api/client.js
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

export const api = {
  // Autenticación
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  async getUsuarios() {
    const res = await fetch(`${API_BASE}/auth/usuarios`);
    return res.json();
  },

  // Módulo 1: Ensamble
  async getPasosEnsamble() {
    const res = await fetch(`${API_BASE}/ensamble/pasos`);
    return res.json();
  },

  async iniciarSesionEnsamble(usuarioId) {
    const res = await fetch(`${API_BASE}/ensamble/iniciar-sesion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario_id: usuarioId })
    });
    return res.json();
  },

  async finalizarSesionEnsamble(data) {
    const res = await fetch(`${API_BASE}/ensamble/finalizar-sesion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Módulo 2: Diagnóstico
  async getEscenariosDiagnostico() {
    const res = await fetch(`${API_BASE}/diagnostico/escenarios`);
    return res.json();
  },

  async registrarSesionDiagnostico(data) {
    const res = await fetch(`${API_BASE}/diagnostico/registrar-resultado`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Módulo 3: Métricas Docente
  async getMetricasDocente() {
    const res = await fetch(`${API_BASE}/metricas/docente`);
    return res.json();
  }
};
