// frontend/src/store/useDiagnosticsStore.js
import { create } from 'zustand';
import { soundEffects } from '../utils/soundEffects';
import { api } from '../api/client';
import confetti from 'canvas-confetti';

export const DIAGNOSTIC_SCENARIOS = [
  {
    id: 1,
    code: 'SCEN_RAM_FAULT',
    title: 'Falla 1: Pantalla Negra y Alarma Sonora (Beep Code)',
    symptom: 'Al pulsar el botón de encendido, los ventiladores giran al 100%, pero el monitor indica "Sin Señal". El altavoz de la placa base emite 1 pitido largo y 2 cortos en bucle.',
    beepPattern: '1_LONG_2_SHORT',
    beepDescription: '1 Pitido Largo, 2 Cortos (Error de inicialización de memoria RAM / Falta de contacto)',
    requiredSequence: [
      'TURN_OFF_PSU',
      'REMOVE_RAM',
      'APPLY_CLEANER',
      'RESEAT_RAM',
      'TURN_ON_PSU',
      'PRESS_POWER'
    ],
    explanation: 'La acumulación de estática o suciedad en las pistas doradas del módulo DDR4 impedía que el bus de memoria pasara el auto-diagnóstico POST (Power-On Self-Test).'
  },
  {
    id: 2,
    code: 'SCEN_NO_POWER',
    title: 'Falla 2: Equipo Completamente Inerte (Sin Alimentación)',
    symptom: 'Al pulsar el interruptor frontal de encendido, el sistema permanece totalmente apagado. Ningún ventilador gira ni se ilumina ningún LED de diagnóstico en la placa.',
    beepPattern: 'SILENCE',
    beepDescription: 'Silencio total (Ausencia de alimentación primaria)',
    requiredSequence: [
      'CHECK_MULTIMETER',
      'CONNECT_ATX_24PIN',
      'TURN_ON_PSU',
      'PRESS_POWER'
    ],
    explanation: 'El conector principal ATX de 24 pines estaba ligeramente desprendido y el interruptor maestro I/O de la fuente de poder se encontraba en posición OFF (0).'
  },
  {
    id: 3,
    code: 'SCEN_CMOS_CORRUPT',
    title: 'Falla 3: Bucle Infinito de Reinicio (Boot Loop tras Fallo BIOS)',
    symptom: 'El sistema arranca durante 3 segundos, se corta bruscamente la corriente y vuelve a encenderse en un ciclo continuo sin lograr inicializar la pantalla de arranque.',
    beepPattern: 'CONTINUOUS_SHORT',
    beepDescription: 'Pitidos cortos repetitivos e irregulares',
    requiredSequence: [
      'TURN_OFF_PSU',
      'SET_JUMPER_CLEAR',
      'WAIT_CMOS_DISCHARGE',
      'SET_JUMPER_NORMAL',
      'TURN_ON_PSU',
      'PRESS_POWER'
    ],
    explanation: 'Parámetros inestables en la memoria no volátil de la BIOS (CMOS). El puenteado del jumper CLRTC restableció los valores de fábrica seguros (Default Safe Settings).'
  },
  {
    id: 4,
    code: 'SCEN_THERMAL_SHUTDOWN',
    title: 'Falla 4: Apagado Repentino por Sobrecalentamiento Térmico',
    symptom: 'El ordenador inicia y carga el sistema operativo, pero al cabo de 20-30 segundos se apaga repentinamente para salvaguardar el microprocesador.',
    beepPattern: 'POST_SUCCESS',
    beepDescription: 'POST inicial exitoso pero seguido de corte térmico',
    requiredSequence: [
      'CHECK_FAN_HEADER',
      'PLUG_CPU_FAN',
      'PRESS_POWER'
    ],
    explanation: 'El conector PWM de 4 pines del ventilador de la CPU no estaba conectado al header CPU_FAN1. El sensor térmico interno activó el shutdown de seguridad al superar los 100°C.'
  }
];

export const useDiagnosticsStore = create((set, get) => ({
  scenarios: DIAGNOSTIC_SCENARIOS,
  activeScenarioIndex: 0,

  // Estados del hardware en el escenario
  psuSwitchOn: false,
  pcPoweredOn: false,
  atx24Connected: false,
  ramInstalled: true,
  ramCleaned: false,
  jumperInClearPosition: false,
  cpuFanConnected: false,

  // Herramienta activa seleccionada
  selectedTool: null, // 'MULTIMETER' | 'CLEANER' | 'JUMPER' | 'SCREWDRIVER'
  multimeterVoltage: 0.0,

  // Registro de acciones realizadas en el escenario actual
  actionHistory: [],
  diagnosticScore: 100,
  failedAttempts: 0,
  hintsUsed: 0,
  timerSeconds: 0,
  isResolved: false,
  evaluationResult: null,
  feedbackAlert: null,
  isGeneratingAI: false,

  generateAIScenario: async () => {
    set({ isGeneratingAI: true, feedbackAlert: null });
    try {
      const res = await api.generateAIScenario(get().scenarios.length);
      if (res?.success && res.scenario) {
        const updated = [...get().scenarios, res.scenario];
        set({ scenarios: updated, isGeneratingAI: false });
        get().selectScenario(updated.length - 1);
      } else {
        set({ isGeneratingAI: false });
      }
    } catch (e) {
      console.error('Error generando escenario IA:', e);
      set({
        isGeneratingAI: false,
        feedbackAlert: { type: 'error', msg: 'No se pudo conectar con EVA-IA para generar el caso.' }
      });
    }
  },

  selectScenario: (index) => {
    const sc = get().scenarios[index];
    if (!sc) return;

    const isRamFault = sc.beepPattern === '1_LONG_2_SHORT';
    const isNoPower = sc.beepPattern === 'SILENCE';
    const isThermal = sc.beepPattern === 'POST_SUCCESS';

    set({
      activeScenarioIndex: index,
      actionHistory: [],
      diagnosticScore: 100,
      failedAttempts: 0,
      hintsUsed: 0,
      timerSeconds: 0,
      isResolved: false,
      evaluationResult: null,
      selectedTool: null,
      feedbackAlert: null,

      // Configuración de estado según escenario (estático o generado por IA)
      psuSwitchOn: isRamFault || sc.beepPattern === 'CONTINUOUS_SHORT' || isThermal,
      pcPoweredOn: false,
      atx24Connected: !isNoPower,
      ramInstalled: true,
      ramCleaned: false,
      jumperInClearPosition: false,
      cpuFanConnected: !isThermal
    });

    // Reproducir síntoma auditivo
    if (sc.beepPattern && sc.beepPattern !== 'SILENCE') {
      setTimeout(() => soundEffects.playBeepCode(sc.beepPattern), 500);
    }
  },

  selectTool: (toolName) => set({ selectedTool: toolName }),

  reproduceBeepCode: () => {
    const { scenarios, activeScenarioIndex } = get();
    const sc = scenarios[activeScenarioIndex];
    if (sc?.beepPattern) {
      soundEffects.playBeepCode(sc.beepPattern);
    }
  },

  // Acción: Encender/Apagar Switch I/O de la Fuente (PSU)
  togglePsuSwitch: () => {
    const { psuSwitchOn, atx24Connected, registerAction } = get();
    soundEffects.playLatchSound();
    const nextState = !psuSwitchOn;
    set({ psuSwitchOn: nextState });

    // Actualizar multímetro
    if (nextState && atx24Connected) {
      set({ multimeterVoltage: 12.08 });
    } else {
      set({ multimeterVoltage: 0.0 });
    }

    registerAction(nextState ? 'TURN_ON_PSU' : 'TURN_OFF_PSU');
  },

  // Acción: Pulsar Botón Power Frontal del Chasis
  pressPowerButton: () => {
    const {
      psuSwitchOn,
      atx24Connected,
      ramCleaned,
      ramInstalled,
      jumperInClearPosition,
      cpuFanConnected,
      activeScenarioIndex,
      registerAction
    } = get();

    soundEffects.playSnapClick();

    if (!psuSwitchOn || !atx24Connected) {
      soundEffects.playErrorSound();
      set({
        pcPoweredOn: false,
        feedbackAlert: {
          type: 'error',
          text: 'El equipo no responde: No hay suministro eléctrico en la placa base (Compruebe PSU o conector ATX 24P).'
        }
      });
      registerAction('PRESS_POWER_FAIL');
      return;
    }

    if (jumperInClearPosition) {
      soundEffects.playErrorSound();
      set({
        pcPoweredOn: false,
        feedbackAlert: {
          type: 'warning',
          text: 'No encienda el equipo con el jumper en posición CLEAR CMOS. Debe retornarlo a NORMAL.'
        }
      });
      registerAction('PRESS_POWER_FAIL');
      return;
    }

    // Evaluación según el escenario
    if (activeScenarioIndex === 0) {
      // RAM fault
      if (!ramCleaned || !ramInstalled) {
        soundEffects.playBeepCode('1_LONG_2_SHORT');
        set({
          feedbackAlert: {
            type: 'error',
            text: 'Falla persistente: 1 beep largo, 2 cortos. El zócalo RAM requiere limpieza dieléctrica y correcto encastre.'
          }
        });
        registerAction('PRESS_POWER_FAIL');
        return;
      }
    } else if (activeScenarioIndex === 3) {
      // Thermal
      if (!cpuFanConnected) {
        soundEffects.playErrorSound();
        set({
          feedbackAlert: {
            type: 'error',
            text: 'Corte térmico de emergencia activado. Conecte el cable de refrigeración al puerto CPU_FAN.'
          }
        });
        registerAction('PRESS_POWER_FAIL');
        return;
      }
    }

    // Éxito en POST
    soundEffects.playBeepCode('POST_SUCCESS');
    set({
      pcPoweredOn: true,
      feedbackAlert: {
        type: 'success',
        text: '¡POST Exitoso! Señal de video restablecida y diagnóstico de 64 bits superado con éxito.'
      }
    });

    registerAction('PRESS_POWER');
    get().checkScenarioResolution();
  },

  // Acción: Retirar / Reinsertar Módulo RAM
  toggleRamModule: () => {
    const { psuSwitchOn, ramInstalled, registerAction } = get();

    // Verificación de riesgo cero (Peligro de estática / descarga en caliente)
    if (psuSwitchOn) {
      soundEffects.playErrorSound();
      set((s) => ({
        diagnosticScore: Math.max(10, s.diagnosticScore - 15),
        failedAttempts: s.failedAttempts + 1,
        feedbackAlert: {
          type: 'error',
          text: '¡Riesgo Eléctrico Grave! Nunca extraiga ni inserte memorias RAM con la fuente energizada.'
        }
      }));
      return;
    }

    soundEffects.playLatchSound();
    const nextState = !ramInstalled;
    set({ ramInstalled: nextState });

    registerAction(nextState ? 'RESEAT_RAM' : 'REMOVE_RAM');
  },

  // Acción: Aplicar Limpiador de Contactos Dieléctrico
  applyContactCleaner: () => {
    const { ramInstalled, registerAction } = get();
    if (ramInstalled) {
      soundEffects.playErrorSound();
      set({
        feedbackAlert: {
          type: 'warning',
          text: 'Retire primero el módulo RAM para poder limpiar las pistas doradas y el slot.'
        }
      });
      return;
    }

    soundEffects.playSnapClick();
    set({
      ramCleaned: true,
      feedbackAlert: {
        type: 'success',
        text: 'Limpiador isopropílico/dieléctrico aplicado en contactos dorados y slot.'
      }
    });

    registerAction('APPLY_CLEANER');
  },

  // Acción: Manipular Jumper CLRTC
  toggleJumper: () => {
    const { jumperInClearPosition, registerAction } = get();
    soundEffects.playLatchSound();
    const next = !jumperInClearPosition;
    set({
      jumperInClearPosition: next,
      feedbackAlert: {
        type: next ? 'warning' : 'success',
        text: next ? 'Jumper colocado en Pines 2-3 (CLEAR CMOS).' : 'Jumper retornado a Pines 1-2 (Modo NORMAL).'
      }
    });

    registerAction(next ? 'SET_JUMPER_CLEAR' : 'SET_JUMPER_NORMAL');
  },

  // Acción: Conectar Cable ATX 24P
  connectAtx24: () => {
    soundEffects.playSnapClick();
    set({
      atx24Connected: true,
      feedbackAlert: {
        type: 'success',
        text: 'Cable principal ATX de 24 pines encajado firmemente en la placa base.'
      }
    });
    get().registerAction('CONNECT_ATX_24PIN');
  },

  // Acción: Conectar Cable CPU_FAN
  connectCpuFan: () => {
    soundEffects.playSnapClick();
    set({
      cpuFanConnected: true,
      feedbackAlert: {
        type: 'success',
        text: 'Cable PWM de 4 pines conectado al terminal CPU_FAN1.'
      }
    });
    get().registerAction('PLUG_CPU_FAN');
  },

  // Usar Multímetro para medir
  measureMultimeter: () => {
    const { psuSwitchOn, atx24Connected } = get();
    const v = psuSwitchOn && atx24Connected ? 12.08 : 0.0;
    set({
      multimeterVoltage: v,
      feedbackAlert: {
        type: 'info',
        text: `Medición en riel +12V: ${v.toFixed(2)} Volts ${v > 0 ? '(Tensión Nominal Correcta)' : '(Sin Corriente)'}`
      }
    });
    get().registerAction('CHECK_MULTIMETER');
  },

  registerAction: (actionKey) => {
    const { actionHistory } = get();
    set({ actionHistory: [...actionHistory, actionKey] });
  },

  incrementTimer: () => {
    const { isResolved } = get();
    if (!isResolved) {
      set((s) => ({ timerSeconds: s.timerSeconds + 1 }));
    }
  },

  checkScenarioResolution: async () => {
    const {
      activeScenarioIndex,
      scenarios,
      actionHistory,
      timerSeconds,
      failedAttempts,
      hintsUsed,
      diagnosticScore
    } = get();

    const sc = scenarios[activeScenarioIndex];

    let finalScore = Math.max(20, diagnosticScore - (failedAttempts * 8) - (hintsUsed * 5));
    let stars = 1;
    if (finalScore >= 90) stars = 5;
    else if (finalScore >= 75) stars = 4;
    else if (finalScore >= 60) stars = 3;
    else if (finalScore >= 45) stars = 2;

    const result = {
      score: finalScore,
      stars,
      timerSeconds,
      explanation: sc.explanation,
      scenarioTitle: sc.title
    };

    set({ isResolved: true, evaluationResult: result });
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });

    // Enviar a la base de datos MySQL
    try {
      await api.registrarSesionDiagnostico({
        usuario_id: 2,
        escenario_id: sc.id,
        estado: 'EXITO',
        tiempo_resolucion_segundos: timerSeconds,
        intentos_fallidos: failedAttempts,
        pistas_usadas: hintsUsed,
        herramientas_empleadas: actionHistory,
        puntaje_obtenido: finalScore,
        calificacion_estrellas: stars
      });
    } catch (e) {
      console.warn('Registro de diagnóstico persistido localmente:', e);
    }
  }
}));
