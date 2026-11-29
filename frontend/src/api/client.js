// frontend/src/api/client.js
const API_BASE = import.meta.env.VITE_API_BASE || '/api';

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
  },

  // Inteligencia Artificial (EVA-IA + Gemini)
  async askAITutor(question, context) {
    const res = await fetch(`${API_BASE}/ai/tutor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, context })
    });
    return res.json();
  },

  async generateAIScenario(existingCount = 4) {
    const res = await fetch(`${API_BASE}/ai/generate-scenario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ existingCount })
    });
    return res.json();
  },

  async getAIEvaluation(metrics) {
    const res = await fetch(`${API_BASE}/ai/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metrics)
    });
    return res.json();
  }
};
