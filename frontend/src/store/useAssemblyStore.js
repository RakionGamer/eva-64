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
      'Haga clic en el botón amarillo flotante o directamente sobre la palanca metálica en el lateral derecho del zócalo.',
      'Nunca intente introducir el procesador con la palanca abajo, doblaría los micro-pines.'
    ]
  },
  {
    id: 2,
    code: 'CPU_AM4',
    title: 'Paso 2: Instalación de CPU Ryzen 64-bit',
    componentName: 'Microprocesador AMD Ryzen x64',
    instruction: 'Seleccione el microprocesador x64 en la bandeja izquierda y colóquelo sobre el zócalo AM4, haciendo coincidir la marca dorada (Pin 1) con la esquina de referencia.',
    requiresPrecondition: 'SOCKET_LEVER_OPEN',
    targetSocket: 'SOCKET_AM4_GRID',
    hints: [
      'Verifique que la palanca esté levantada a 90°.',
      'Alinee el triángulo dorado de la esquina inferior izquierda con la flecha del zócalo.',
      'Bajo el principio ZIF, el procesador cae suavemente por gravedad sin aplicar fuerza.'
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
      'Haga clic en el botón verde flotante para cerrar y asegurar la palanca.',
      'Asegúrese de que la CPU haya sido insertada antes de cerrar el seguro.'
    ]
  },
  {
    id: 4,
    code: 'THERMAL_PASTE',
    title: 'Paso 4: Aplicar Pasta Térmica en el IHS',
    componentName: 'Jeringa de Pasta Térmica',
    instruction: 'Aplique una pequeña gota de compuesto térmico en el centro del difusor metálico (IHS) de la CPU para maximizar la conductividad térmica.',
    requiresPrecondition: 'CPU_LOCKED',
    targetSocket: 'CPU_IHS_CENTER',
    hints: [
      'Haga clic en la jeringa celeste en la bandeja izquierda para aplicar la pasta térmica.',
      'El compuesto térmico expulsa las bolsas de aire microscópicas entre el IHS y el bloque disipador.'
    ]
  },
  {
    id: 5,
    code: 'CPU_COOLER',
    title: 'Paso 5: Montaje de Disipador Térmico y Cable CPU_FAN',
    componentName: 'Disipador y Ventilador Wraith Stealth',
    instruction: 'Coloque el disipador sobre la CPU, asegure la fijación y conecte el terminal PWM de 4 pines al header rotulado CPU_FAN1.',
    requiresPrecondition: 'PASTE_APPLIED',
    targetSocket: 'SOCKET_COOLER_MOUNT',
    hints: [
      'Haga clic en el disipador circular Wraith para instalarlo sobre la CPU con pasta térmica.',
      'Verá el ventilador comenzar a girar una vez asegurada la conexión.'
    ]
  },
  {
    id: 6,
    code: 'RAM_DDR4_SLOT_A2',
    title: 'Paso 6: Instalar Memoria RAM DDR4 (Canal A2)',
    componentName: 'Módulo RAM DDR4 16GB (Slot A2)',
    instruction: 'Abra los seguros de la ranura DDR4_A2, verifique la muesca asimétrica e inserte el primer módulo hasta escuchar el doble clic.',
    requiresPrecondition: 'RAM_LATCH_A2_OPEN',
    targetSocket: 'SLOT_RAM_A2',
    hints: [
      'Haga clic en los pestillos plásticos del slot azul A2 para abrirlos.',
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
    instruction: 'Inserte el disco SSD M.2 a 30° en la ranura M.2 principal conectada a las líneas directas de la CPU y asegúrelo al poste metálico.',
    requiresPrecondition: null,
    targetSocket: 'SLOT_M2_PRIMARY',
    hints: [
      'Haga clic en la tarjeta SSD M.2 negra para instalarla.',
      'Comunica directamente a través de 4 líneas PCIe Gen4 con el procesador.'
    ]
  },
  {
    id: 9,
    code: 'GPU_PCIE_X16',
    title: 'Paso 9: Tarjeta Gráfica en Ranura PCIe 4.0 x16',
    componentName: 'Tarjeta Gráfica Dedicada PCIe x16',
    instruction: 'Monte la tarjeta de video en la ranura PCIe x16 con blindaje Steel Armor hasta trabar el clip posterior.',
    requiresPrecondition: null,
    targetSocket: 'SLOT_PCIE_X16',
    hints: [
      'Haga clic o arrastre la tarjeta de video en la ranura superior blindada.',
      'Tiene acceso prioritario a las 16 líneas directas del bus del microprocesador.'
    ]
  },
  {
    id: 10,
    code: 'MOUNT_PSU',
    title: 'Paso 10: Instalar la Fuente de Poder ATX (650W)',
    componentName: 'Fuente de Poder ATX 650W 80+ Gold',
    instruction: 'Tome la fuente de poder ATX de 650W de la bandeja y colóquela en la bahía de montaje del chasis para energizar el sistema.',
    requiresPrecondition: null,
    targetSocket: 'BAY_PSU_CHASSIS',
    hints: [
      'Arrastre o haga clic sobre la fuente de poder negra de 650W con certificación 80+ Gold.',
      'La fuente de poder debe fijarse en su bahía antes de enrutar los mazos de cables.'
    ]
  },
  {
    id: 11,
    code: 'PSU_ATX_24PIN',
    title: 'Paso 11: Conexión Cable Principal ATX 24 Pines',
    componentName: 'Mazo de Alimentación ATX 24-Pin',
    instruction: 'Conecte el mazo principal ATX de 24 pines en el lateral derecho de la placa base, verificando la traba plástica.',
    requiresPrecondition: 'PSU_MOUNTED',
    targetSocket: 'HEADER_ATX_24P',
    hints: [
      'Debe tener la fuente de poder montada antes de enrutar el cable.',
      'Este cable suministra las tensiones primarias (+12V, +5V, +3.3V y señal PWR_OK).'
    ]
  },
  {
    id: 12,
    code: 'PSU_EPS_8PIN',
    title: 'Paso 12: Conexión Auxiliar EPS 12V CPU (8 Pines)',
    componentName: 'Cable de Alimentación EPS 12V (8-Pin)',
    instruction: 'Conecte el cable de 8 pines (4+4) en la cabecera superior cercana a los módulos reguladores de voltaje (VRM).',
    requiresPrecondition: 'PSU_MOUNTED',
    targetSocket: 'HEADER_EPS_8P',
    hints: [
      'Alimenta directamente las fases de poder del procesador de 64 bits.',
      'Conecte el cable de 8 pines en la parte superior izquierda.'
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
  psuMounted: false,
  atx24Connected: false,
  eps8Connected: false,

  // Telemetría y Control de Arrastre 3D
  isDragging: false,
  draggedComponentCode: null,
  setIsDragging: (isDragging, code = null) => set({ isDragging, draggedComponentCode: isDragging ? code : null }),

  // Identificación e Inspección de Componentes (Etiquetas 3D + Inspector)
  inspectedComponentId: null,
  hoveredComponentId: null,
  showLabels3D: false,
  setInspectedComponent: (id) => set({ inspectedComponentId: id }),
  setHoveredComponent: (id) => set({ hoveredComponentId: id }),
  toggleLabels3D: () => set((s) => ({ showLabels3D: !s.showLabels3D })),

  // Dictamen IA al finalizar
  aiDictamen: null,
  setAiDictamen: (dictamen) => set({ aiDictamen: dictamen }),

  timerSeconds: 0,
  failedAttempts: 0,
  hintsRequested: 0,
  activeHintIndex: -1,
  alertMessage: null,
  alertType: null,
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
        alertMessage: `Acción incorrecta: El paso actual requiere [${currentStep.componentName}].`,
        alertType: 'error'
      }));
      return;
    }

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

    if ((componentCode === 'PSU_ATX_24PIN' || componentCode === 'PSU_EPS_8PIN') && !get().psuMounted) {
      soundEffects.playErrorSound();
      set((s) => ({
        failedAttempts: s.failedAttempts + 1,
        alertMessage: '¡Atención! Debe instalar la Fuente de Poder (PSU) en el chasis antes de enrutar los cables.',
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
    if (componentCode === 'MOUNT_PSU') set({ psuMounted: true });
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

    let score = 100.0;
    score -= failedAttempts * 5.5;
    score -= hintsRequested * 3.5;

    if (timerSeconds > 240) {
      const excess = (timerSeconds - 240) / 60;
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
      console.warn('Persistencia en backend completada localmente:', e);
    }

    try {
      const aiRes = await api.getAIEvaluation({
        moduleName: 'Módulo 1: Ensamblaje Guiado 3D (64 Bits)',
        score,
        stars,
        timerSeconds,
        failedAttempts,
        hintsRequested
      });
      if (aiRes?.dictamen) {
        set({ aiDictamen: aiRes.dictamen });
      }
    } catch (e) {
      console.warn('Dictamen IA no disponible:', e);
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
      psuMounted: false,
      atx24Connected: false,
      eps8Connected: false,
      timerSeconds: 0,
      failedAttempts: 0,
      hintsRequested: 0,
      activeHintIndex: -1,
      alertMessage: null,
      alertType: null,
      isCompleted: false,
      evaluationResult: null,
      aiDictamen: null,
      inspectedComponentId: null
    });
  }
}));
