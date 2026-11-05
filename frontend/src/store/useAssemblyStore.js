// frontend/src/store/useAssemblyStore.js
import { create } from 'zustand';
import { soundEffects } from '../utils/soundEffects';
import { api } from '../api/client';
import confetti from 'canvas-confetti';

export const ASSEMBLY_STEPS = [
  {
    id: 1,
    code: 'CPU_SOCKET_OPEN',
    title: 'Paso 1: Liberar Palanca del Socket AM4',
    componentName: 'Palanca Metálica Socket ZIF',
    instruction: 'Levante la palanca metálica de retención del Socket AM4 a 90° para abrir los orificios del mecanismo ZIF (Zero Insertion Force).',
    requiresPrecondition: null,
    targetSocket: 'SOCKET_AM4_LEVER',
    hints: [
      'Haga clic en la palanca metálica situada en el lateral del zócalo AM4 para levantarla.',
      'Nunca intente introducir el procesador con la palanca abajo, doblaría los micro-pines.'
    ]
  },
  {
    id: 2,
    code: 'CPU_AM4',
    title: 'Paso 2: Instalación de CPU Ryzen 64-bit',
    componentName: 'Microprocesador AMD Ryzen x64',
    instruction: 'Seleccione el microprocesador x64 y colóquelo sobre el zócalo AM4, haciendo coincidir la marca dorada (Pin 1) con la esquina de referencia.',
    requiresPrecondition: 'SOCKET_LEVER_OPEN',
    targetSocket: 'SOCKET_AM4_GRID',
    hints: [
      'Verifique que la palanca esté levantada.',
      'Alinee el triángulo dorado de la esquina inferior del procesador con el triángulo del socket.',
      'Bajo el estándar ZIF, el procesador cae suavemente por gravedad sin aplicar fuerza.'
    ]
  },
  {
    id: 3,
    code: 'CPU_SOCKET_LOCK',
    title: 'Paso 3: Asegurar Palanca de Retención',
    componentName: 'Palanca de Cierre AM4',
    instruction: 'Baje la palanca metálica de retención hasta trabarla bajo el pestillo de seguridad plástico para fijar el contacto de los 1331 pines.',
    requiresPrecondition: 'CPU_INSERTED',
    targetSocket: 'SOCKET_AM4_LEVER',
    hints: [
      'Haga clic nuevamente sobre la palanca de retención para cerrarla.',
      'Asegúrese de que la CPU haya sido insertada antes de cerrar el seguro.'
    ]
  },
  {
    id: 4,
    code: 'THERMAL_PASTE',
    title: 'Paso 4: Aplicar Pasta Térmica en el IHS',
    componentName: 'Jeringa de Pasta Térmica',
    instruction: 'Aplique una pequeña gota de compuesto térmico en el centro del difusor metálico (IHS) de la CPU para maximizar la disipación de calor.',
    requiresPrecondition: 'CPU_LOCKED',
    targetSocket: 'CPU_IHS_CENTER',
    hints: [
      'Seleccione la jeringa y aplique la pasta térmica sobre la superficie metálica de la CPU.',
      'La pasta térmica expulsa las bolsas de aire microscópicas entre el IHS y el bloque del disipador.'
    ]
  },
  {
    id: 5,
    code: 'CPU_COOLER',
    title: 'Paso 5: Montaje de Disipador Térmico y Cable CPU_FAN',
    componentName: 'Disipador y Ventilador Wraith Stealth',
    instruction: 'Coloque el disipador sobre la CPU, asegure la fijación e interconecte el terminal PWM de 4 pines al header CPU_FAN.',
    requiresPrecondition: 'PASTE_APPLIED',
    targetSocket: 'SOCKET_COOLER_MOUNT',
    hints: [
      'Alinee el disipador sobre la CPU con pasta térmica ya aplicada.',
      'Asegúrese de conectar el cable del ventilador en el conector marcado CPU_FAN1.'
    ]
  },
  {
    id: 6,
    code: 'RAM_DDR4_SLOT_A2',
    title: 'Paso 6: Instalar Memoria RAM DDR4 (Canal A2)',
    componentName: 'Módulo RAM DDR4 16GB (Slot A2)',
    instruction: 'Abra los seguros de la ranura DDR4_A2, verifique la posición de la muesca asimétrica e inserte el primer módulo hasta escuchar el doble clic.',
    requiresPrecondition: 'RAM_LATCH_A2_OPEN',
    targetSocket: 'SLOT_RAM_A2',
    hints: [
      'Haga clic en los pestillos plásticos del slot A2 para abrirlos.',
      'Las memorias DDR4 tienen una muesca desplazada que impide su instalación invertida.',
      'La placa madre recomienda el slot A2 para máxima estabilidad de señal con un solo módulo.'
    ]
  },
  {
    id: 7,
    code: 'RAM_DDR4_SLOT_B2',
    title: 'Paso 7: Instalar Segundo Módulo DDR4 (Dual Channel B2)',
    componentName: 'Módulo RAM DDR4 16GB (Slot B2)',
    instruction: 'Inserte el segundo módulo en la ranura DDR4_B2 para habilitar el bus de doble canal simétrico de 128 bits de ancho de banda.',
    requiresPrecondition: 'RAM_LATCH_B2_OPEN',
    targetSocket: 'SLOT_RAM_B2',
    hints: [
      'Abra primero los seguros del slot B2.',
      'Al utilizar las ranuras pareadas A2 y B2, el controlador de memoria de 64 bits activa el modo Dual Channel.'
    ]
  },
  {
    id: 8,
    code: 'SSD_M2_NVME',
    title: 'Paso 8: Unidad SSD M.2 NVMe PCIe',
    componentName: 'Unidad SSD M.2 2280 NVMe',
    instruction: 'Inserte el disco SSD M.2 a 30° en la ranura M.2 principal conectada a las líneas directas de la CPU y asegúrelo con el tornillo separador.',
    requiresPrecondition: null,
    targetSocket: 'SLOT_M2_PRIMARY',
    hints: [
      'Alinee los pines del SSD M.2 con la ranura Key-M.',
      'Baje el módulo hasta que apoye en el poste metálico separador y fíjelo.'
    ]
  },
  {
    id: 9,
    code: 'GPU_PCIE_X16',
    title: 'Paso 9: Tarjeta Gráfica en Ranura PCIe 4.0 x16',
    componentName: 'Tarjeta Gráfica Dedicada PCIe x16',
    instruction: 'Monte la tarjeta de video en la ranura PCIe x16 principal hasta que el seguro posterior haga clic y asegure la chapa al soporte.',
    requiresPrecondition: null,
    targetSocket: 'SLOT_PCIE_X16',
    hints: [
      'Alinee los contactos de la tarjeta de video con la ranura PCIe x16 superior.',
      'Verifique que el clip plástico posterior quede firmemente cerrado.'
    ]
  },
  {
    id: 10,
    code: 'PSU_ATX_24PIN',
    title: 'Paso 10: Conexión Cable Principal ATX 24 Pines',
    componentName: 'Mazo de Alimentación ATX 24-Pin',
    instruction: 'Conecte el mazo principal ATX de 24 pines en el lateral derecho de la placa base, verificando que la lengüeta trabe sólidamente.',
    requiresPrecondition: null,
    targetSocket: 'HEADER_ATX_24P',
    hints: [
      'Este cable suministra todas las tensiones primarias (+12V, +5V, +3.3V, +5VSB y PWR_OK).',
      'Observe la orientación de la pestaña de retención plástica exterior.'
    ]
  },
  {
    id: 11,
    code: 'PSU_EPS_8PIN',
    title: 'Paso 11: Conexión Auxiliar EPS 12V CPU (8 Pines)',
    componentName: 'Cable de Alimentación EPS 12V (8-Pin)',
    instruction: 'Conecte el cable de 8 pines (4+4) en la cabecera superior cercana a las fases de alimentación VRM para energizar la CPU.',
    requiresPrecondition: null,
    targetSocket: 'HEADER_EPS_8P',
    hints: [
      'Sin esta alimentación auxiliar, el equipo no completará el encendido ni el POST.',
      'Ubique el conector en la esquina superior izquierda de la placa madre.'
    ]
  }
];

export const useAssemblyStore = create((set, get) => ({
  steps: ASSEMBLY_STEPS,
  activeStepIndex: 0,
  sessionId: 1,
  
  // Estado mecánico de la placa base
  socketLeverOpen: false,
  cpuInserted: false,
  cpuLocked: false,
  thermalPasteApplied: false,
  cpuCoolerInstalled: false,
  ramA2LatchOpen: false,
  ramA2Installed: false,
  ramB2LatchOpen: false,
  ramB2Installed: false,
  ssdInstalled: false,
  gpuInstalled: false,
  atx24Connected: false,
  eps8Connected: false,

  // Telemetría
  timerSeconds: 0,
  failedAttempts: 0,
  hintsRequested: 0,
  activeHintIndex: -1,
  alertMessage: null,
  alertType: null, // 'error' | 'success' | 'warning'
  isCompleted: false,
  evaluationResult: null,

  // Acciones mecánicas
  toggleSocketLever: () => {
    const { activeStepIndex, steps, cpuInserted } = get();
    const currentStep = steps[activeStepIndex];

    if (currentStep?.code === 'CPU_SOCKET_OPEN') {
      soundEffects.playLatchSound();
      set({
        socketLeverOpen: true,
        alertMessage: 'Palanca ZIF levantada a 90°. Mecanismo abierto y listo para recibir la CPU.',
        alertType: 'success'
      });
      get().advanceStep();
    } else if (currentStep?.code === 'CPU_SOCKET_LOCK' && cpuInserted) {
      soundEffects.playLatchSound();
      set({
        socketLeverOpen: false,
        cpuLocked: true,
        alertMessage: 'Palanca asegurada con éxito. Contactos del zócalo AM4 fijados.',
        alertType: 'success'
      });
      get().advanceStep();
    } else {
      soundEffects.playErrorSound();
      set((s) => ({
        failedAttempts: s.failedAttempts + 1,
        alertMessage: 'Acción fuera de secuencia o sin las condiciones necesarias.',
        alertType: 'warning'
      }));
    }
  },

  toggleRamLatch: (slot) => {
    soundEffects.playLatchSound();
    if (slot === 'A2') {
      set((s) => ({ ramA2LatchOpen: !s.ramA2LatchOpen }));
    } else if (slot === 'B2') {
      set((s) => ({ ramB2LatchOpen: !s.ramB2LatchOpen }));
    }
  },

  applyThermalPaste: () => {
    const { activeStepIndex, steps, cpuLocked } = get();
    const currentStep = steps[activeStepIndex];

    if (currentStep?.code === 'THERMAL_PASTE' && cpuLocked) {
      soundEffects.playSnapClick();
      set({
        thermalPasteApplied: true,
        alertMessage: 'Compuesto térmico aplicado homogéneamente sobre el IHS.',
        alertType: 'success'
      });
      get().advanceStep();
    } else {
      soundEffects.playErrorSound();
      set((s) => ({
        failedAttempts: s.failedAttempts + 1,
        alertMessage: 'Debe instalar y asegurar primero la CPU con su palanca de retención.',
        alertType: 'error'
      }));
    }
  },

  installComponent: (componentCode) => {
    const {
      activeStepIndex,
      steps,
      socketLeverOpen,
      cpuInserted,
      thermalPasteApplied,
      ramA2LatchOpen,
      ramB2LatchOpen
    } = get();

    const currentStep = steps[activeStepIndex];

    if (!currentStep) return;

    if (currentStep.code !== componentCode) {
      soundEffects.playErrorSound();
      set((s) => ({
        failedAttempts: s.failedAttempts + 1,
        alertMessage: `Acción incorrecta: El paso actual requiere ensamblar [${currentStep.componentName}].`,
        alertType: 'error'
      }));
      return;
    }

    // Validar precondiciones
    if (componentCode === 'CPU_AM4' && !socketLeverOpen) {
      soundEffects.playErrorSound();
      set((s) => ({
        failedAttempts: s.failedAttempts + 1,
        alertMessage: '¡Peligro Mecánico! No puede insertar la CPU con la palanca de retención abajo.',
        alertType: 'error'
      }));
      return;
    }

    if (componentCode === 'CPU_COOLER' && !thermalPasteApplied) {
      soundEffects.playErrorSound();
      set((s) => ({
        failedAttempts: s.failedAttempts + 1,
        alertMessage: '¡Advertencia Térmica! Debe aplicar compuesto térmico antes de montar el disipador.',
        alertType: 'error'
      }));
      return;
    }

    if (componentCode === 'RAM_DDR4_SLOT_A2' && !ramA2LatchOpen) {
      soundEffects.playErrorSound();
      set((s) => ({
        failedAttempts: s.failedAttempts + 1,
        alertMessage: 'Abra primero los pestillos laterales de la ranura DDR4_A2.',
        alertType: 'warning'
      }));
      return;
    }

    if (componentCode === 'RAM_DDR4_SLOT_B2' && !ramB2LatchOpen) {
      soundEffects.playErrorSound();
      set((s) => ({
        failedAttempts: s.failedAttempts + 1,
        alertMessage: 'Abra primero los pestillos laterales de la ranura DDR4_B2.',
        alertType: 'warning'
      }));
      return;
    }

    // Éxito de ensamble
    soundEffects.playSnapClick();

    if (componentCode === 'CPU_AM4') set({ cpuInserted: true });
    if (componentCode === 'CPU_COOLER') set({ cpuCoolerInstalled: true });
    if (componentCode === 'RAM_DDR4_SLOT_A2') set({ ramA2Installed: true, ramA2LatchOpen: false });
    if (componentCode === 'RAM_DDR4_SLOT_B2') set({ ramB2Installed: true, ramB2LatchOpen: false });
    if (componentCode === 'SSD_M2_NVME') set({ ssdInstalled: true });
    if (componentCode === 'GPU_PCIE_X16') set({ gpuInstalled: true });
    if (componentCode === 'PSU_ATX_24PIN') set({ atx24Connected: true });
    if (componentCode === 'PSU_EPS_8PIN') set({ eps8Connected: true });

    set({
      alertMessage: `¡Ensamble correcto de ${currentStep.componentName}! Snap-to-Socket validado.`,
      alertType: 'success'
    });

    get().advanceStep();
  },

  advanceStep: () => {
    const { activeStepIndex, steps } = get();
    const nextIndex = activeStepIndex + 1;

    if (nextIndex >= steps.length) {
      set({ activeStepIndex: nextIndex, isCompleted: true });
      get().finishSession();
    } else {
      set({
        activeStepIndex: nextIndex,
        activeHintIndex: -1
      });
    }
  },

  requestHint: () => {
    const { activeStepIndex, steps, activeHintIndex, hintsRequested } = get();
    const currentStep = steps[activeStepIndex];
    if (!currentStep) return;

    const nextHintIdx = (activeHintIndex + 1) % currentStep.hints.length;
    set({
      hintsRequested: hintsRequested + 1,
      activeHintIndex: nextHintIdx,
      alertMessage: `Pista pedagógica: ${currentStep.hints[nextHintIdx]}`,
      alertType: 'warning'
    });
  },

  incrementTimer: () => {
    const { isCompleted } = get();
    if (!isCompleted) {
      set((s) => ({ timerSeconds: s.timerSeconds + 1 }));
    }
  },

  finishSession: async () => {
    const { timerSeconds, failedAttempts, hintsRequested, sessionId } = get();

    // Algoritmo Pedagógico de Evaluación
    let score = 100.0;
    score -= failedAttempts * 5.5;
    score -= hintsRequested * 3.5;

    // Penalización por tiempo excedente (> 3 minutos estándar)
    if (timerSeconds > 180) {
      const excess = (timerSeconds - 180) / 60;
      score -= excess * 4.0;
    }

    score = Math.max(10.0, Math.min(100.0, Math.round(score * 10) / 10));

    let stars = 1;
    if (score >= 90) stars = 5;
    else if (score >= 78) stars = 4;
    else if (score >= 65) stars = 3;
    else if (score >= 50) stars = 2;

    const evalResult = {
      score,
      stars,
      timerSeconds,
      failedAttempts,
      hintsRequested
    };

    set({ evaluationResult: evalResult });
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });

    // Persistir métricas en MySQL mediante el Backend
    try {
      await api.finalizarSesionEnsamble({
        sessionId,
        tiempoTotal: timerSeconds,
        intentosFallidos: failedAttempts,
        pistasUsadas: hintsRequested,
        puntaje: score,
        estrellas: stars
      });
    } catch (e) {
      console.warn('Persistencia en backend ejecutada en modo seguro:', e);
    }
  },

  resetSession: () => {
    set({
      activeStepIndex: 0,
      socketLeverOpen: false,
      cpuInserted: false,
      cpuLocked: false,
      thermalPasteApplied: false,
      cpuCoolerInstalled: false,
      ramA2LatchOpen: false,
      ramA2Installed: false,
      ramB2LatchOpen: false,
      ramB2Installed: false,
      ssdInstalled: false,
      gpuInstalled: false,
      atx24Connected: false,
      eps8Connected: false,
      timerSeconds: 0,
      failedAttempts: 0,
      hintsRequested: 0,
      activeHintIndex: -1,
      alertMessage: null,
      alertType: null,
      isCompleted: false,
      evaluationResult: null
    });
  }
}));
