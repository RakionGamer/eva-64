// frontend/src/components/ui/AssemblyHUD.jsx
// Interfaz idéntica al diseño de referencia (media_1793855172974_3da7798c.jpg)
// Tipografía Inter, tarjetas de paso con checklist, componentes con checkmarks, controles y botón Siguiente
import React from 'react';
import { useAssemblyStore } from '../../store/useAssemblyStore';
import { getCatalogItem } from '../../data/hardwareCatalog';
import { AITutorWidget } from './AITutorWidget';
import {
  CheckCircle2,
  Circle,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Info,
  Lightbulb,
  ChevronRight,
  Cpu,
  Fan,
  Layers,
  CircuitBoard,
  Tv,
  HardDrive,
  Zap,
  Award,
  Star,
  Tag,
  X,
  Sparkles
} from 'lucide-react';

const STEP_CHECKLISTS = {
  CPU_SOCKET_OPEN: [
    'Ubica la palanca metálica en el lateral derecho del zócalo AM4',
    'Libérala de la pestaña plástica de retención',
    'Levántala verticalmente a 90° para abrir los orificios ZIF'
  ],
  CPU_AM4: [
    'Toma el procesador exclusivamente por los bordes',
    'Alinea el triángulo dorado (Pin 1) con la esquina de referencia',
    'Deposita la CPU suavemente por gravedad (Zero Insertion Force)'
  ],
  CPU_SOCKET_LOCK: [
    'Baja la palanca metálica hasta la posición horizontal',
    'Asegura la cabeza de la palanca bajo el gancho plástico',
    'Verifica que los 1331 pines queden firmemente asegurados'
  ],
  THERMAL_PASTE: [
    'Ubica el centro del difusor térmico niquelado (IHS)',
    'Dispensa una pequeña gota del tamaño de un grano de arroz',
    'Evita el exceso para impedir desbordes hacia el PCB'
  ],
  CPU_COOLER: [
    'Posiciona el disipador Wraith Stealth sobre la CPU',
    'Ajusta los tornillos cautivos en patrón diagonal en X',
    'Conecta el cable PWM de 4 pines al cabezal CPU_FAN1'
  ],
  RAM_DDR4_SLOT_A2: [
    'Abre los pestillos laterales de la ranura DIMM_A2',
    'Verifica la muesca central asimétrica del módulo DDR4',
    'Presiona firmemente en ambos extremos hasta oír el clic'
  ],
  RAM_DDR4_SLOT_B2: [
    'Abre los pestillos laterales de la ranura DIMM_B2',
    'Alinea la muesca del segundo módulo de memoria',
    'Presiona hasta activar el bus Dual Channel de 128 bits'
  ],
  SSD_M2_NVME: [
    'Inserta el módulo M.2 a 30° en la ranura M2_1',
    'Bájalo suavemente hasta hacer contacto con el poste',
    'Asegura la tarjeta con el tornillo separador'
  ],
  GPU_PCIE_X16: [
    'Alinea la tarjeta gráfica con la ranura PCIe 4.0 x16 blindada',
    'Inserta la chapa posterior de acero en el chasis',
    'Presiona hasta que el seguro fishtail posterior trabe'
  ],
  MOUNT_PSU: [
    'Toma la fuente de poder ATX 650W 80+ Gold',
    'Colócala en la bahía de montaje del chasis',
    'Verifica la correcta orientación del ventilador y rejilla'
  ],
  PSU_ATX_24PIN: [
    'Alinea el mazo de 24 pines con el conector lateral derecho',
    'Verifica la orientación de la pestaña de seguridad',
    'Presiona hasta que la traba plástica encaje'
  ],
  PSU_EPS_8PIN: [
    'Ubica el conector auxiliar de 8 pines (CPU 12V) cerca del VRM',
    'Alinea los pines y la traba mecánica',
    'Presiona hasta asegurar la alimentación directa del procesador'
  ]
};

export function AssemblyHUD({
  isVisible = true,
  onResetCamera,
  onZoomIn,
  onZoomOut
}) {
  const {
    steps,
    activeStepIndex,
    cpuInserted,
    cpuLocked,
    cpuCoolerInstalled,
    ramA2Installed,
    ramB2Installed,
    gpuInstalled,
    ssdInstalled,
    psuMounted,
    atx24Connected,
    eps8Connected,
    requestHint,
    advanceStep,
    evaluationResult,
    resetSession,
    alertMessage,
    alertType,
    inspectedComponentId,
    hoveredComponentId,
    setInspectedComponent,
    showLabels3D,
    toggleLabels3D,
    aiDictamen
  } = useAssemblyStore();

  const currentStep = steps[activeStepIndex];
  const activeInspectId = hoveredComponentId || inspectedComponentId;
  const inspectedItem = activeInspectId ? getCatalogItem(activeInspectId) : null;
  const checklistItems = STEP_CHECKLISTS[currentStep?.code] || [
    'Verifica la orientación y muesca del componente',
    'Alinea cuidadosamente con el zócalo objetivo',
    'Presiona suavemente hasta fijar el contacto'
  ];

  // Componentes principales de la arquitectura
  const componentCategories = [
    {
      id: 'cpu',
      catalogCode: 'CPU_AM4',
      name: 'Procesador',
      icon: Cpu,
      isCompleted: cpuInserted && cpuLocked,
      isActive: currentStep?.code?.includes('CPU_')
    },
    {
      id: 'cooler',
      catalogCode: 'CPU_COOLER',
      name: 'Disipador',
      icon: Fan,
      isCompleted: cpuCoolerInstalled,
      isActive: currentStep?.code === 'CPU_COOLER' || currentStep?.code === 'THERMAL_PASTE'
    },
    {
      id: 'ram',
      catalogCode: 'RAM_DDR4_SLOT_A2',
      name: 'Memoria RAM',
      icon: Layers,
      isCompleted: ramA2Installed && ramB2Installed,
      isActive: currentStep?.code?.includes('RAM_')
    },
    {
      id: 'motherboard',
      catalogCode: 'MOTHERBOARD_ATX',
      name: 'Tarjeta Madre',
      icon: CircuitBoard,
      isCompleted: true,
      isActive: false
    },
    {
      id: 'gpu',
      catalogCode: 'GPU_PCIE_X16',
      name: 'Tarjeta Gráfica',
      icon: Tv,
      isCompleted: gpuInstalled,
      isActive: currentStep?.code === 'GPU_PCIE_X16'
    },
    {
      id: 'storage',
      catalogCode: 'SSD_M2_NVME',
      name: 'Almacenamiento',
      icon: HardDrive,
      isCompleted: ssdInstalled,
      isActive: currentStep?.code === 'SSD_M2_NVME'
    },
    {
      id: 'psu',
      catalogCode: 'MOUNT_PSU',
      name: 'Fuente de Poder',
      icon: Zap,
      isCompleted: psuMounted && atx24Connected && eps8Connected,
      isActive: currentStep?.code?.includes('PSU_') || currentStep?.code === 'MOUNT_PSU'
    }
  ];

  if (!isVisible) return null;

  return (
    <>
      {/* ============================================================== */}
      {/* 1. LADO IZQUIERDO: TARJETAS DE PASO Y PROGRESO                  */}
      {/* ============================================================== */}
      <div className="sim-left-panel-container">
        {currentStep && (
          <div className="sim-step-card">
            <h2 className="sim-step-title">{currentStep.componentName}</h2>
            <p className="sim-step-desc">{currentStep.instruction}</p>

            {/* Checklist interactivo con viñetas verdes */}
            <div className="sim-checklist-block">
              {checklistItems.map((item, idx) => (
                <div key={idx} className="sim-checklist-item">
                  <CheckCircle2 size={16} className="checklist-green-icon" />
                  <span className="checklist-text">{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tarjeta de Progreso del Paso */}
        <div className="sim-progress-card">
          <div className="progress-card-top">
            <span className="progress-title">Progreso del paso</span>
            <span className="progress-counter">
              {Math.min(activeStepIndex + 1, steps.length)}/{steps.length}
            </span>
          </div>

          <div className="sim-progress-track">
            <div
              className="sim-progress-fill"
              style={{
                width: `${((activeStepIndex + 1) / steps.length) * 100}%`
              }}
            />
          </div>
        </div>

        {/* Mensaje de Alerta / Feedback pedagógico */}
        {alertMessage && (
          <div className={`sim-alert-chip alert-${alertType || 'info'}`}>
            <span>{alertMessage}</span>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 2. BARRA INFERIOR IZQUIERDA: CONTROLES DE NAVEGACIÓN Y CÁMARA   */}
      {/* ============================================================== */}
      <div className="sim-bottom-controls-bar">
        <button
          className="btn-control-pill"
          onClick={() => onResetCamera && onResetCamera('general')}
          title="Restablecer vista orbital general"
        >
          <RotateCcw size={15} />
          <span>Rotar</span>
        </button>

        <button
          className="btn-control-pill"
          onClick={() => onZoomIn && onZoomIn()}
          title="Acercar cámara"
        >
          <ZoomIn size={15} />
          <span>Acercar</span>
        </button>

        <button
          className="btn-control-pill"
          onClick={() => onZoomOut && onZoomOut()}
          title="Alejar cámara"
        >
          <ZoomOut size={15} />
          <span>Alejar</span>
        </button>

        <button
          className="btn-control-pill"
          onClick={() => onResetCamera && onResetCamera('socket')}
          title="Enfocar zócalo y componentes"
        >
          <Info size={15} />
          <span>Información</span>
        </button>

        <button
          className="btn-control-pill"
          onClick={requestHint}
          title="Pedir pista pedagógica sobre el paso actual"
        >
          <Lightbulb size={15} className="text-amber-400" />
          <span>Consejos</span>
        </button>

        <button
          className={`btn-control-pill ${showLabels3D ? 'active-pill' : ''}`}
          onClick={toggleLabels3D}
          title="Mostrar u ocultar nombres flotantes sobre los componentes 3D"
        >
          <Tag size={15} className={showLabels3D ? 'text-cyan-400' : ''} />
          <span>Etiquetas 3D</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* 2B. TARJETA INSPECTOR DE COMPONENTES (HOVER / CLIC)            */}
      {/* ============================================================== */}
      {inspectedItem && (
        <div className="eva-inspector-card">
          <div className="inspector-header">
            <div>
              <span className="inspector-category">{inspectedItem.category}</span>
              <h4 className="inspector-title">{inspectedItem.name}</h4>
            </div>
            {inspectedComponentId && !hoveredComponentId && (
              <button
                className="btn-inspector-close"
                onClick={() => setInspectedComponent(null)}
                title="Cerrar ficha"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <p className="inspector-desc">{inspectedItem.shortDesc}</p>
          <div className="inspector-64bit-box">
            <strong>Rol en 64 bits:</strong> {inspectedItem.bit64Role}
          </div>
          <div className="inspector-specs">{inspectedItem.specs}</div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. LADO DERECHO: PANEL DE COMPONENTES DE HARDWARE               */}
      {/* ============================================================== */}
      <aside className="sim-right-components-panel">
        <div className="components-heading-row">
          <h3 className="components-heading">Componentes</h3>
          <span className="components-hint-mini">Clic para info</span>
        </div>

        <div className="components-list-wrap">
          {componentCategories.map((comp) => {
            const Icon = comp.icon;
            const isInspected = inspectedComponentId === comp.catalogCode;
            return (
              <div
                key={comp.id}
                onClick={() =>
                  setInspectedComponent(isInspected ? null : comp.catalogCode)
                }
                className={`component-row-item clickable ${
                  comp.isActive ? 'active' : comp.isCompleted ? 'completed' : ''
                } ${isInspected ? 'inspected' : ''}`}
                title="Haz clic para ver qué hace este componente"
              >
                <div className="comp-left-content">
                  <Icon size={18} className="comp-icon" />
                  <span className="comp-name">{comp.name}</span>
                </div>

                <div className="comp-status-indicator">
                  {comp.isCompleted ? (
                    <CheckCircle2 size={18} className="text-emerald-400" />
                  ) : comp.isActive ? (
                    <div className="active-glow-circle">
                      <CheckCircle2 size={18} className="text-cyan-400" />
                    </div>
                  ) : (
                    <Circle size={18} className="text-slate-600" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* ============================================================== */}
      {/* 4. ESQUINA INFERIOR DERECHA: BOTÓN "SIGUIENTE PASO >"           */}
      {/* ============================================================== */}
      <div className="sim-bottom-right-action">
        <button
          className="btn-next-step"
          onClick={advanceStep}
          title="Avanzar al siguiente paso de la práctica"
        >
          <span>Siguiente paso</span>
          <ChevronRight size={18} />
        </button>
      </div>

      {/* ============================================================== */}
      {/* 4B. ASISTENTE TUTOR IA CONTEXTUAL (EVA-IA)                     */}
      {/* ============================================================== */}
      <AITutorWidget
        context={{
          module: 'Ensamblaje Guiado 3D',
          stepTitle: currentStep?.title,
          stepCode: currentStep?.code,
          componentName: currentStep?.componentName
        }}
      />

      {/* ============================================================== */}
      {/* 5. MODAL DE EVALUACIÓN FINAL                                    */}
      {/* ============================================================== */}
      {evaluationResult && (
        <div className="modal-backdrop">
          <div className="evaluation-modal">
            <div className="modal-header">
              <Award size={44} className="text-amber-400" />
              <h2>¡Ensamble de 64 Bits Superado!</h2>
              <p>Métricas de desempeño registradas en base de datos</p>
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

            {aiDictamen && (
              <div className="eva-ai-dictamen-box">
                <div className="dictamen-header">
                  <Sparkles size={15} className="text-cyan-400" />
                  <span>Dictamen Pedagógico EVA-IA</span>
                </div>
                <p>{aiDictamen}</p>
              </div>
            )}

            <div className="modal-actions">
              <button className="btn-secondary" onClick={resetSession}>
                Repetir Práctica
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
