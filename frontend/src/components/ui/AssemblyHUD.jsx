// frontend/src/components/ui/AssemblyHUD.jsx
import React, { useEffect, useState } from 'react';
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
  ChevronUp,
  Info,
  Sparkles,
  Eye,
  EyeOff,
  Minimize2
} from 'lucide-react';

export function AssemblyHUD() {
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

  // Estados locales para colapsar / ocultar paneles individualmente o en conjunto
  const [showInstruction, setShowInstruction] = useState(true);
  const [showChecklist, setShowChecklist] = useState(true);

  const allHidden = !showInstruction && !showChecklist;

  const toggleAllUI = () => {
    const nextState = allHidden;
    setShowInstruction(nextState);
    setShowChecklist(nextState);
  };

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
      {showInstruction ? (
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

                {/* Botones para ocultar tarjeta superior o toda la interfaz */}
                <div style={{ display: 'flex', gap: '0.35rem', marginLeft: '0.35rem' }}>
                  <button
                    className="btn-hud-icon"
                    onClick={() => setShowInstruction(false)}
                    title="Ocultar solo esta tarjeta de instrucciones"
                  >
                    <ChevronUp size={16} />
                  </button>
                  <button
                    className="btn-hud-icon"
                    onClick={() => {
                      setShowInstruction(false);
                      setShowChecklist(false);
                    }}
                    title="Ocultar toda la interfaz (Modo Vista Libre 3D)"
                  >
                    <EyeOff size={16} />
                  </button>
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
      ) : (
        // Chip flotante minimalista para reabrir solo la tarjeta de pasos si está oculta
        !allHidden && (
          <div className="hud-collapsed-top">
            <button
              className="btn-restore-chip"
              onClick={() => setShowInstruction(true)}
              title="Mostrar tarjeta del paso actual"
            >
              <Eye size={14} className="text-cyan-400" />
              <span>Paso {activeStepIndex + 1}: {currentStep?.componentName || 'Completado'}</span>
            </button>
          </div>
        )
      )}

      {/* ============================================================== */}
      {/* 2. PANEL LATERAL: CHECKLIST SECUENCIAL OBLIGATORIO             */}
      {/* ============================================================== */}
      {showChecklist ? (
        <aside className="hud-checklist-panel">
          <div className="checklist-header">
            <div className="checklist-title">
              <CheckCircle2 size={18} className="text-cyan-400" />
              <span>Secuencia de Montaje x64</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <div className="checklist-progress">
                {activeStepIndex}/{steps.length} completados
              </div>
              <button
                className="btn-hud-icon"
                onClick={() => setShowChecklist(false)}
                title="Ocultar panel de Secuencia de Montaje"
              >
                <ChevronRight size={16} />
              </button>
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
      ) : (
        // Chip flotante lateral para reabrir la lista de pasos
        !allHidden && (
          <div className="hud-collapsed-right">
            <button
              className="btn-restore-chip"
              onClick={() => setShowChecklist(true)}
              title="Mostrar lista de la Secuencia de Montaje"
            >
              <Eye size={14} className="text-cyan-400" />
              <span>Secuencia ({activeStepIndex}/{steps.length})</span>
            </button>
          </div>
        )
      )}

      {/* ============================================================== */}
      {/* 3. BOTÓN FLOTANTE SUPERIOR CUANDO TODO ESTÁ OCULTO             */}
      {/* ============================================================== */}
      {allHidden && (
        <div className="hud-restore-pill">
          <button className="btn-restore-pill" onClick={toggleAllUI}>
            <Eye size={16} />
            <span>Mostrar Guía y Secuencia de Montaje</span>
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. BOTÓN PERMANENTE EN LA ESQUINA INFERIOR-DERECHA (TOGGLE)    */}
      {/* ============================================================== */}
      <div className="hud-bottom-actions">
        <button
          className="btn-toggle-hud"
          onClick={toggleAllUI}
          title={allHidden ? "Mostrar Interfaz Completa" : "Ocultar toda la interfaz para vista 3D despejada"}
        >
          {allHidden ? (
            <>
              <Eye size={15} className="text-cyan-400" />
              <span>Mostrar Interfaz</span>
            </>
          ) : (
            <>
              <EyeOff size={15} className="text-amber-400" />
              <span>Ocultar Interfaz (Vista Libre)</span>
            </>
          )}
        </button>
      </div>

      {/* ============================================================== */}
      {/* 5. MODAL DE EVALUACIÓN Y CALIFICACIÓN                          */}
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
              <button
                className="btn-primary"
                disabled
                style={{ opacity: 0.6, cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.45rem' }}
                title="Módulo 2 bloqueado por el docente durante la práctica de ensamble"
              >
                <Lock size={15} className="text-amber-400" />
                <span>Módulo 2: Diagnóstico (Bloqueado)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
