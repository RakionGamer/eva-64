// frontend/src/components/ui/HomeView.jsx
import React from 'react';
import { Cpu, Activity, ArrowRight, CheckCircle2 } from 'lucide-react';

export function HomeView({ onStartModule1, onStartModule2 }) {
  return (
    <div className="eva-home-container">
      {/* Banner de Bienvenida */}
      <div className="home-welcome-banner">
        <h2 className="welcome-title">¡Bienvenido al Entorno Virtual de Aprendizaje!</h2>
        <p className="welcome-subtitle">
          Simula, arma y diagnostica arquitecturas de 64 bits. Aprende de forma segura, práctica e interactiva.
        </p>
      </div>

      {/* Sección: Módulos Principales */}
      <div className="home-section-block">
        <h3 className="section-heading">Módulos principales</h3>

        <div className="modules-grid-duo">
          {/* Módulo 1: Ensamblaje Guiado */}
          <div className="module-card card-module-1">
            <div className="module-card-icon blue-glow">
              <Cpu size={32} className="text-cyan-400" />
            </div>
            <div className="module-card-body">
              <span className="module-number-tag">Módulo 1:</span>
              <h4 className="module-card-title">Ensamblaje Guiado</h4>
              <p className="module-card-desc">
                Aprende a ensamblar un computador de 64 bits paso a paso.
              </p>
            </div>
            <button className="btn-module-primary" onClick={onStartModule1}>
              <span>Comenzar</span>
            </button>
          </div>

          {/* Módulo 2: Diagnóstico de Fallas (Habilitado con EVA-IA) */}
          <div className="module-card card-module-2">
            <div className="module-card-icon green-glow">
              <Activity size={32} className="text-emerald-400" />
            </div>
            <div className="module-card-body">
              <span className="module-number-tag green-tag">Módulo 2:</span>
              <h4 className="module-card-title">Diagnóstico de Fallas</h4>
              <p className="module-card-desc">
                Identifica y soluciona problemas en hardware mediante escenarios realistas y desafíos generados por IA.
              </p>
            </div>
            <button className="btn-module-secondary" onClick={onStartModule2}>
              <span>Comenzar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sección: Tu Progreso */}
      <div className="home-progress-card">
        <div className="progress-card-header">
          <h3 className="section-heading">Tu progreso</h3>
          <button className="btn-outline-pill">Ver detalle</button>
        </div>

        <div className="progress-metrics-row">
          {/* Gráfico circular de porcentaje */}
          <div className="circular-progress-wrap">
            <svg width="100" height="100" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="url(#progressGradient)"
                strokeWidth="8"
                strokeDasharray="251.2"
                strokeDashoffset="87.9" // 65%
                strokeLinecap="round"
                fill="none"
                transform="rotate(-90 50 50)"
              />
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#22c55e" />
                </linearGradient>
              </defs>
            </svg>
            <div className="circular-progress-text">
              <span className="progress-val">65%</span>
              <span className="progress-sub">completado</span>
            </div>
          </div>

          {/* Indicadores cuantitativos */}
          <div className="stat-pill-box">
            <span className="stat-big-number">8</span>
            <span className="stat-small-label">Lecciones<br />completadas</span>
          </div>

          <div className="stat-pill-box">
            <span className="stat-big-number">12</span>
            <span className="stat-small-label">Simulaciones<br />realizadas</span>
          </div>

          <div className="stat-pill-box">
            <span className="stat-big-number">3</span>
            <span className="stat-small-label">Evaluaciones<br />aprobadas</span>
          </div>
        </div>
      </div>
    </div>
  );
}
