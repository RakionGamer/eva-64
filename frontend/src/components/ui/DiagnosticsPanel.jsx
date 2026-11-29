// frontend/src/components/ui/DiagnosticsPanel.jsx
import React, { useEffect } from 'react';
import { useDiagnosticsStore } from '../../store/useDiagnosticsStore';
import { AITutorWidget } from './AITutorWidget';
import {
  Volume2,
  Gauge,
  Sparkles,
  Zap,
  Power,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Star,
  Activity,
  Layers,
  Thermometer,
  ShieldCheck
} from 'lucide-react';

export function DiagnosticsPanel({ onGoToDashboard }) {
  const {
    scenarios,
    activeScenarioIndex,
    selectScenario,
    reproduceBeepCode,
    psuSwitchOn,
    pcPoweredOn,
    atx24Connected,
    ramInstalled,
    ramCleaned,
    jumperInClearPosition,
    cpuFanConnected,
    multimeterVoltage,
    feedbackAlert,
    actionHistory,
    isResolved,
    evaluationResult,
    timerSeconds,
    incrementTimer,
    togglePsuSwitch,
    pressPowerButton,
    toggleRamModule,
    applyContactCleaner,
    toggleJumper,
    connectAtx24,
    connectCpuFan,
    measureMultimeter,
    generateAIScenario,
    isGeneratingAI
  } = useDiagnosticsStore();

  const currentScenario = scenarios[activeScenarioIndex];

  useEffect(() => {
    const timer = setInterval(() => {
      incrementTimer();
    }, 1000);
    return () => clearInterval(timer);
  }, [incrementTimer]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="diag-container">
      {/* ============================================================== */}
      {/* 1. SELECTOR DE ESCENARIOS DE AVERÍA REALES                     */}
      {/* ============================================================== */}
      <div className="diag-scenario-selector">
        {scenarios.map((sc, idx) => (
          <button
            key={sc.id}
            className={`scenario-btn ${idx === activeScenarioIndex ? 'active' : ''}`}
            onClick={() => selectScenario(idx)}
          >
            <div className="scenario-btn-index">
              {sc.isAIGenerated ? '✦ Caso IA' : `Falla #${sc.id}`}
            </div>
            <div className="scenario-btn-title">{sc.title}</div>
          </button>
        ))}

        <button
          className="scenario-btn ai-gen-btn"
          onClick={generateAIScenario}
          disabled={isGeneratingAI}
          title="Generar un nuevo caso clínico inédito usando Inteligencia Artificial"
        >
          <div className="scenario-btn-index">
            <Sparkles size={13} /> EVA-IA
          </div>
          <div className="scenario-btn-title">
            {isGeneratingAI ? 'Generando caso...' : '+ Generar Falla con IA'}
          </div>
        </button>
      </div>

      <div className="diag-main-grid">
        {/* ============================================================== */}
        {/* 2. SÍNTOMAS DEL PROBLEMA & BEACON AUDITIVO (BEEP CODE)         */}
        {/* ============================================================== */}
        <section className="diag-card symptom-card">
          <div className="card-header">
            <Activity className="text-amber-400" size={20} />
            <h3 className="card-title">Síntomas Reportados por el Usuario</h3>
            <span className="timer-badge">{formatTime(timerSeconds)}</span>
          </div>

          <div className="symptom-description">
            <p>{currentScenario.symptom}</p>
          </div>

          {currentScenario.beepPattern && currentScenario.beepPattern !== 'SILENCE' && (
            <div className="beep-box">
              <div className="beep-info">
                <Volume2 className="text-cyan-400" size={20} />
                <div>
                  <div className="beep-label">Señal Sonora de la Placa Base (Buzzer):</div>
                  <div className="beep-val">{currentScenario.beepDescription}</div>
                </div>
              </div>
              <button className="btn-sound" onClick={reproduceBeepCode}>
                <Volume2 size={16} />
                <span>Oír Pitido de Alarma</span>
              </button>
            </div>
          )}

          {/* Alertas de retroalimentación inmediata */}
          {feedbackAlert && (
            <div className={`feedback-card feedback-${feedbackAlert.type}`}>
              <AlertCircle size={18} />
              <span>{feedbackAlert.text}</span>
            </div>
          )}

          {/* Estado del Sistema */}
          <div className="system-state-box">
            <div className="state-item">
              <span>Suministro PSU (I/O):</span>
              <strong className={psuSwitchOn ? 'text-emerald-400' : 'text-slate-400'}>
                {psuSwitchOn ? 'ENCENDIDO (I)' : 'APAGADO (O)'}
              </strong>
            </div>
            <div className="state-item">
              <span>Arranque Placa Base (POST):</span>
              <strong className={pcPoweredOn ? 'text-emerald-400' : 'text-rose-400'}>
                {pcPoweredOn ? 'SISTEMA OPERATIVO OK' : 'SIN SEÑAL / NO POST'}
              </strong>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 3. BANCO DE TRABAJO Y HERRAMIENTAS INTERACTIVAS               */}
        {/* ============================================================== */}
        <section className="diag-card tools-card">
          <div className="card-header">
            <Layers className="text-cyan-400" size={20} />
            <h3 className="card-title">Herramientas de Diagnóstico y Reparación</h3>
          </div>

          <div className="tools-grid">
            {/* 1. Multímetro Digital */}
            <div className="tool-box multimeter-box">
              <div className="tool-box-header">
                <Gauge size={18} className="text-cyan-400" />
                <span>Multímetro Digital (Riel +12V)</span>
              </div>
              <div className="multimeter-lcd">
                {multimeterVoltage.toFixed(2)} <span className="lcd-unit">V DC</span>
              </div>
              <button className="btn-tool-action" onClick={measureMultimeter}>
                Puntas de Prueba en Conector ATX
              </button>
            </div>

            {/* 2. Limpiador Dieléctrico / Alcohol Isopropílico */}
            <div className="tool-box">
              <div className="tool-box-header">
                <Sparkles size={18} className="text-emerald-400" />
                <span>Spray Limpiador de Contactos</span>
              </div>
              <div className="tool-status">
                Estado pistas: <strong>{ramCleaned ? 'Limpio y Desoxidado' : 'Con Impurezas/Óxido'}</strong>
              </div>
              <button className="btn-tool-action" onClick={applyContactCleaner}>
                Aplicar en Ranura y Contactos RAM
              </button>
            </div>

            {/* 3. Módulo RAM DDR4 */}
            <div className="tool-box">
              <div className="tool-box-header">
                <ShieldCheck size={18} className="text-indigo-400" />
                <span>Módulo de Memoria RAM</span>
              </div>
              <div className="tool-status">
                Posición: <strong>{ramInstalled ? 'Insertado en Ranura A2' : 'Extraído para Inspección'}</strong>
              </div>
              <button className="btn-tool-action" onClick={toggleRamModule}>
                {ramInstalled ? 'Extraer Módulo del Slot' : 'Reinsertar y Bloquear Seguros'}
              </button>
            </div>

            {/* 4. Jumper CLRTC (Clear CMOS) */}
            <div className="tool-box">
              <div className="tool-box-header">
                <Zap size={18} className="text-amber-400" />
                <span>Jumper CLRTC (Restablecer BIOS)</span>
              </div>
              <div className="tool-status">
                Posición: <strong>{jumperInClearPosition ? 'Pines 2-3 (CLEAR CMOS)' : 'Pines 1-2 (NORMAL)'}</strong>
              </div>
              <button className="btn-tool-action" onClick={toggleJumper}>
                {jumperInClearPosition ? 'Retornar Jumper a Normal' : 'Puenteador en Modo CLEAR CMOS'}
              </button>
            </div>

            {/* 5. Cable de Alimentación ATX 24P */}
            <div className="tool-box">
              <div className="tool-box-header">
                <Zap size={18} className="text-blue-400" />
                <span>Mazo de Energía ATX 24 Pines</span>
              </div>
              <div className="tool-status">
                Conexión: <strong>{atx24Connected ? 'Conectado a la Placa' : 'Desconectado / Flojo'}</strong>
              </div>
              <button
                className="btn-tool-action"
                disabled={atx24Connected}
                onClick={connectAtx24}
              >
                {atx24Connected ? 'Conectado Correctamente' : 'Insertar Conector Firme'}
              </button>
            </div>

            {/* 6. Cabecera PWM CPU_FAN */}
            <div className="tool-box">
              <div className="tool-box-header">
                <Thermometer size={18} className="text-rose-400" />
                <span>Cable del Ventilador CPU_FAN</span>
              </div>
              <div className="tool-status">
                Conexión: <strong>{cpuFanConnected ? 'Conectado al Header' : 'Suelto / Desconectado'}</strong>
              </div>
              <button
                className="btn-tool-action"
                disabled={cpuFanConnected}
                onClick={connectCpuFan}
              >
                {cpuFanConnected ? 'Conectado al Puerto PWM' : 'Enchufar a CPU_FAN1'}
              </button>
            </div>
          </div>

          {/* Interruptores de Energía */}
          <div className="power-controls-bar">
            <button
              className={`btn-psu-switch ${psuSwitchOn ? 'psu-on' : 'psu-off'}`}
              onClick={togglePsuSwitch}
            >
              <Power size={18} />
              <span>Interruptor Maestro PSU: {psuSwitchOn ? 'ENCENDIDO [I]' : 'APAGADO [O]'}</span>
            </button>

            <button className="btn-chassis-power" onClick={pressPowerButton}>
              <Power size={18} className="text-emerald-400" />
              <span>Pulsar Botón de Encendido Frontal (Power)</span>
            </button>
          </div>
        </section>
      </div>

      {/* Historial de telemetría de acciones en vivo */}
      <div className="action-history-console">
        <div className="console-title">Registro de Acciones Ejecutadas por el Alumno:</div>
        <div className="console-tags">
          {actionHistory.length === 0 ? (
            <span className="text-slate-500 italic">No se han registrado acciones aún.</span>
          ) : (
            actionHistory.map((act, i) => (
              <span key={i} className="action-pill">
                #{i + 1} {act}
              </span>
            ))
          )}
        </div>
      </div>

      {/* Modal de Éxito en Diagnóstico */}
      {isResolved && evaluationResult && (
        <div className="modal-backdrop">
          <div className="evaluation-modal">
            <div className="modal-header">
              <CheckCircle2 size={44} className="text-emerald-400" />
              <h2>¡Avería Diagnosticada y Reparada!</h2>
              <p>{evaluationResult.scenarioTitle}</p>
            </div>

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

            <div className="explanation-box">
              <strong>Causa Raíz Resuelta:</strong>
              <p>{evaluationResult.explanation}</p>
            </div>

            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => selectScenario(activeScenarioIndex)}
              >
                Repetir Escenario
              </button>
              <button className="btn-primary" onClick={onGoToDashboard}>
                Ir al Panel de Métricas Docente
              </button>
            </div>
          </div>
        </div>
      )}
      <AITutorWidget
        context={{
          module: 'Diagnóstico de Fallas',
          scenarioTitle: currentScenario?.title
        }}
      />
    </div>
  );
}
