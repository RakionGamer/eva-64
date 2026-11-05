// frontend/src/components/ui/AssemblyHUD.jsx
import React, { useEffect } from 'react';
import { useAssemblyStore } from '../../store/useAssemblyStore';
import {
  CheckCircle2,
  Lock,
  HelpCircle,
  Clock,
  AlertTriangle,
  Star,
  Award,
  ChevronRight,
  Info,
  Sparkles
} from 'lucide-react';

export function AssemblyHUD({ onGoToDiagnostics }) {
  const {
    steps,
    activeStepIndex,
    timerSeconds,
    failedAttempts,
    hintsRequested,
    alertMessage,
    alertType,
    requestHint,
    incrementTimer,
    evaluationResult,
    resetSession
  } = useAssemblyStore();

  const currentStep = steps[activeStepIndex];

  // Temporizador en tiempo real
  useEffect(() => {
    const interval = setInterval(() => {
      incrementTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [incrementTimer]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <>
      {/* ============================================================== */}
      {/* 1. BARRA SUPERIOR: INSTRUCCIÓN TÉCNICA Y CRONÓMETRO            */}
      {/* ============================================================== */}
      <div className="hud-top-container">
        {currentStep ? (
          <div className="hud-instruction-card">
            <div className="instruction-header">
              <span className="step-badge">Paso {activeStepIndex + 1} de {steps.length}</span>
              <h2 className="instruction-title">{currentStep.title}</h2>
              <div className="telemetry-pill">
                <Clock size={15} />
                <span>{formatTime(timerSeconds)}</span>
              </div>
            </div>

            <p className="instruction-text">{currentStep.instruction}</p>

            <div className="instruction-footer">
              <div className="target-pill">
                <Info size={14} />
                <span>Socket Objetivo: <strong>{currentStep.targetSocket}</strong></span>
              </div>

              <button className="btn-hint" onClick={requestHint}>
                <HelpCircle size={16} />
                <span>Pedir Pista Pedagógica ({hintsRequested} usadas)</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="hud-instruction-card success-banner">
            <Sparkles size={20} className="text-emerald-400" />
            <span className="font-semibold text-emerald-300">¡Arquitectura de 64 bits Completamente Ensamblada!</span>
          </div>
        )}

        {/* Notificación de Retroalimentación Inmediata */}
        {alertMessage && (
          <div className={`hud-alert-banner alert-${alertType || 'info'}`}>
            <AlertTriangle size={18} />
            <span>{alertMessage}</span>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 2. PANEL LATERAL: CHECKLIST SECUENCIAL OBLIGATORIO             */}
      {/* ============================================================== */}
      <aside className="hud-checklist-panel">
        <div className="checklist-header">
          <div className="checklist-title">
            <CheckCircle2 size={18} className="text-cyan-400" />
            <span>Secuencia de Montaje x64</span>
          </div>
          <div className="checklist-progress">
            {activeStepIndex}/{steps.length} completados
          </div>
        </div>

        <div className="checklist-progress-bar">
          <div
            className="checklist-progress-fill"
            style={{ width: `${(activeStepIndex / steps.length) * 100}%` }}
          />
        </div>

        <div className="checklist-items-scroll">
          {steps.map((step, idx) => {
            const isCompleted = idx < activeStepIndex;
            const isActive = idx === activeStepIndex;
            const isLocked = idx > activeStepIndex;

            return (
              <div
                key={step.id}
                className={`checklist-item ${
                  isCompleted ? 'completed' : isActive ? 'active' : 'locked'
                }`}
              >
                <div className="item-icon">
                  {isCompleted ? (
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  ) : isLocked ? (
                    <Lock size={15} className="text-slate-500" />
                  ) : (
                    <ChevronRight size={16} className="text-cyan-400 animate-pulse" />
                  )}
                </div>

                <div className="item-content">
                  <div className="item-title">{step.componentName}</div>
                  <div className="item-sub">{step.code}</div>
                </div>

                {isActive && <div className="active-dot" />}
              </div>
            );
          })}
        </div>

        <div className="checklist-footer">
          <div className="stat-row">
            <span className="text-slate-400">Intentos no válidos:</span>
            <span className={failedAttempts > 0 ? 'text-amber-400 font-bold' : 'text-slate-300'}>
              {failedAttempts}
            </span>
          </div>
          <div className="stat-row">
            <span className="text-slate-400">Pistas solicitadas:</span>
            <span className="text-slate-300">{hintsRequested}</span>
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* 3. MODAL DE EVALUACIÓN Y CALIFICACIÓN EN ESTRELLAS (1 a 5)     */}
      {/* ============================================================== */}
      {evaluationResult && (
        <div className="modal-backdrop">
          <div className="evaluation-modal">
            <div className="modal-header">
              <Award size={40} className="text-amber-400" />
              <h2>¡Ensamble de 64 Bits Superado!</h2>
              <p>Métricas registradas y persistidas en la base de datos relacional</p>
            </div>

            {/* Estrellas de Desempeño */}
            <div className="stars-container">
              {[1, 2, 3, 4, 5].map((starIdx) => (
                <Star
                  key={starIdx}
                  size={36}
                  className={starIdx <= evaluationResult.stars ? 'star-filled' : 'star-empty'}
                />
              ))}
            </div>

            <div className="score-display">
              <span className="score-number">{evaluationResult.score}</span>
              <span className="score-denom">/ 100 Puntos</span>
            </div>

            {/* Desglose de Telemetría */}
            <div className="metrics-grid">
              <div className="metric-box">
                <span className="metric-label">Tiempo Total</span>
                <span className="metric-value">{formatTime(evaluationResult.timerSeconds)}</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Intentos Fallidos</span>
                <span className="metric-value text-amber-400">{evaluationResult.failedAttempts}</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Pistas Usadas</span>
                <span className="metric-value">{evaluationResult.hintsRequested}</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Calificación</span>
                <span className="metric-value text-emerald-400">{evaluationResult.stars} / 5 Estrellas</span>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={resetSession}>
                Repetir Práctica
              </button>
              <button className="btn-primary" onClick={onGoToDiagnostics}>
                Continuar a Módulo 2: Diagnóstico de Fallas
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
