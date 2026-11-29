// frontend/src/components/3d/HardwareParts.jsx
// Modelos 3D de alta fidelidad industrial e hiperrealismo para EVA 64
// CPU Ryzen x64, Pasta Térmica, Wraith Cooler, RAM DDR4, M.2 NVMe, GPU, PSU y Cables
import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAssemblyStore } from '../../store/useAssemblyStore';
import { getCatalogItem } from '../../data/hardwareCatalog';
import {
  getCpuTexture,
  getRamTexture,
  getPsuTexture,
  getGpuTexture,
  getSsdTexture
} from '../../utils/pcbTextures';

/**
 * Componente envoltorio que implementa Drag-and-Drop 3D magnético
 * con captura de puntero física (setPointerCapture) y actualización directa de matriz (60/120 FPS).
 */
function DraggablePart({
  code,
  isInstalled,
  trayPosition,
  installedPosition,
  targetSocketPosition,
  snapDistance = 0.16,
  onSnap,
  children
}) {
  const groupRef = useRef();
  const activeStepIndex = useAssemblyStore((s) => s.activeStepIndex);
  const steps = useAssemblyStore((s) => s.steps);
  const setIsDragging = useAssemblyStore((s) => s.setIsDragging);
  const showLabels3D = useAssemblyStore((s) => s.showLabels3D);
  const setHoveredComponent = useAssemblyStore((s) => s.setHoveredComponent);
  const catalogInfo = useMemo(() => getCatalogItem(code), [code]);

  const currentStep = steps[activeStepIndex];
  const isCurrentStep = currentStep?.code === code;

  const isHeldRef = useRef(false);
  const dragStartCoords = useRef({ x: 0, y: 0 });
  const [inSnapRange, setInSnapRange] = useState(false);

  // Plano de arrastre horizontal a la altura de trabajo
  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.065), []);

  useEffect(() => {
    if (groupRef.current && !isHeldRef.current) {
      const p = isInstalled ? installedPosition : trayPosition;
      groupRef.current.position.set(p[0], p[1], p[2]);
    }
  }, [isInstalled, trayPosition, installedPosition]);

  const handlePointerDown = (e) => {
    if (isInstalled) return;
    e.stopPropagation();

    isHeldRef.current = true;
    dragStartCoords.current = { x: e.clientX, y: e.clientY };

    // Capturar puntero para evitar pérdida de seguimiento al mover el ratón rápidamente
    if (e.target && e.target.setPointerCapture) {
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch (err) {}
    }

    setIsDragging(true, code);
    document.body.style.cursor = 'grabbing';
  };

  const handlePointerMove = (e) => {
    if (!isHeldRef.current || !groupRef.current) return;
    e.stopPropagation();

    const intersect = new THREE.Vector3();
    if (e.ray && e.ray.intersectPlane(dragPlane, intersect)) {
      const cx = Math.max(-0.95, Math.min(0.95, intersect.x));
      const cz = Math.max(-0.7, Math.min(0.7, intersect.z));

      // Actualización directa en 3D
      groupRef.current.position.set(cx, 0.075, cz);

      const dist = Math.hypot(cx - targetSocketPosition[0], cz - targetSocketPosition[2]);
      setInSnapRange(dist < snapDistance);
    }
  };

  const handlePointerUp = (e) => {
    if (!isHeldRef.current || !groupRef.current) return;
    e.stopPropagation();

    isHeldRef.current = false;
    setIsDragging(false, null);
    document.body.style.cursor = 'auto';

    if (e.target && e.target.releasePointerCapture) {
      try {
        e.target.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }

    const curX = groupRef.current.position.x;
    const curZ = groupRef.current.position.z;
    const dist = Math.hypot(curX - targetSocketPosition[0], curZ - targetSocketPosition[2]);
    const moveDist = Math.hypot(
      e.clientX - dragStartCoords.current.x,
      e.clientY - dragStartCoords.current.y
    );

    // Si fue solo un clic leve (< 6px), procesar como clic directo
    if (moveDist < 6) {
      onSnap();
      if (!isInstalled) {
        groupRef.current.position.set(trayPosition[0], trayPosition[1], trayPosition[2]);
      }
      setInSnapRange(false);
      return;
    }

    // Arrastre con intención
    if (dist < snapDistance && isCurrentStep) {
      onSnap();
      setInSnapRange(false);
    } else {
      if (dist < snapDistance) {
        onSnap(); // Mostrar advertencia pedagógica
      }
      // Retorno elástico suave a la bandeja
      groupRef.current.position.set(trayPosition[0], trayPosition[1], trayPosition[2]);
      setInSnapRange(false);
    }
  };

  const initialPos = isInstalled ? installedPosition : trayPosition;

  return (
    <>
      <group
        ref={groupRef}
        position={initialPos}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredComponent(code);
          if (!isInstalled) document.body.style.cursor = isHeldRef.current ? 'grabbing' : 'grab';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredComponent(null);
          if (!isHeldRef.current) document.body.style.cursor = 'auto';
        }}
      >
        {children}
        {showLabels3D && catalogInfo && (
          <Html position={[0, 0.11, 0]} center style={{ pointerEvents: 'none' }}>
            <div className="eva-3d-label-pill">
              <span className="eva-3d-label-dot" />
              <span>{catalogInfo.name}</span>
            </div>
          </Html>
        )}
      </group>

      {/* Halo de encaje en el suelo del zócalo (Snap Target) */}
      {isCurrentStep && !isInstalled && (
        <group position={[targetSocketPosition[0], 0.015, targetSocketPosition[2]]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.045, 0.058, 32]} />
            <meshBasicMaterial
              color={inSnapRange ? '#10b981' : '#0284c7'}
              transparent
              opacity={inSnapRange ? 0.9 : 0.45}
            />
          </mesh>
        </group>
      )}
    </>
  );
}

export function HardwareParts() {
  const {
    cpuInserted,
    thermalPasteApplied,
    cpuCoolerInstalled,
    ramA2Installed,
    ramB2Installed,
    ssdInstalled,
    gpuInstalled,
    psuMounted,
    atx24Connected,
    eps8Connected,
    installComponent,
    applyThermalPaste
  } = useAssemblyStore();

  const fanRef = useRef();

  // Texturas de alta fidelidad
  const cpuTexture = useMemo(() => getCpuTexture(), []);
  const ramTexture = useMemo(() => getRamTexture(), []);
  const psuTexture = useMemo(() => getPsuTexture(), []);
  const gpuTexture = useMemo(() => getGpuTexture(), []);
  const ssdTexture = useMemo(() => getSsdTexture(), []);

  useFrame((state, delta) => {
    if (fanRef.current && cpuCoolerInstalled) {
      fanRef.current.rotation.y += delta * 6;
    }
  });

  return (
    <group>
      {/* ============================================================== */}
      {/* 1. CPU AMD RYZEN 7 5800X (IHS Níquel grabado y Pin 1 Dorado)   */}
      {/* ============================================================== */}
      <DraggablePart
        code="CPU_AM4"
        isInstalled={cpuInserted}
        trayPosition={[-0.55, 0.02, -0.28]}
        installedPosition={[-0.08, 0.022, -0.06]}
        targetSocketPosition={[-0.08, 0.022, -0.06]}
        onSnap={() => installComponent('CPU_AM4')}
      >
        {/* Sustrato verde FR-4 multicapa con contactos de borde */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.076, 0.0025, 0.076]} />
          <meshStandardMaterial color="#15803d" roughness={0.3} metalness={0.15} />
        </mesh>

        {/* Contactos dorados en los cantos del sustrato */}
        <mesh position={[0, -0.001, 0]}>
          <boxGeometry args={[0.074, 0.0005, 0.074]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.1} />
        </mesh>

        {/* Difusor Térmico Integrado (IHS) de cobre niquelado */}
        <mesh position={[0, 0.0025, 0]} castShadow>
          <boxGeometry args={[0.066, 0.0035, 0.066]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
        </mesh>

        {/* Superficie superior texturizada con grabado láser AMD Ryzen 7, seriales y Pin 1 */}
        <mesh position={[0, 0.0044, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <planeGeometry args={[0.065, 0.065]} />
          <meshStandardMaterial
            map={cpuTexture}
            roughness={0.28}
            metalness={0.35}
          />
        </mesh>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 2. JERINGA DE PASTA TÉRMICA Y GOTA SOBRE EL IHS                */}
      {/* ============================================================== */}
      {thermalPasteApplied && (
        <mesh position={[-0.08, 0.028, -0.06]}>
          <sphereGeometry args={[0.0085, 20, 20]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.35} />
        </mesh>
      )}

      <DraggablePart
        code="THERMAL_PASTE"
        isInstalled={thermalPasteApplied}
        trayPosition={[-0.55, 0.025, -0.14]}
        installedPosition={[-0.08, 0.028, -0.06]}
        targetSocketPosition={[-0.08, 0.028, -0.06]}
        onSnap={applyThermalPaste}
      >
        <group rotation={[0, 0, Math.PI / 6]}>
          {/* Cuerpo transparente de la jeringa con pasta visible */}
          <mesh castShadow>
            <cylinderGeometry args={[0.006, 0.006, 0.09, 16]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.25} transparent opacity={0.85} />
          </mesh>
          {/* Núcleo de compuesto térmico gris plata en el interior */}
          <mesh position={[0, -0.01, 0]}>
            <cylinderGeometry args={[0.0052, 0.0052, 0.065, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.4} roughness={0.3} />
          </mesh>
          {/* Cánula / Aguja dosificadora metálica */}
          <mesh position={[0, -0.052, 0]}>
            <cylinderGeometry args={[0.0016, 0.0016, 0.022, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.15} />
          </mesh>
          {/* Émbolo ergonómico posterior */}
          <mesh position={[0, 0.052, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.016, 16]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
        </group>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 3. DISIPADOR Y VENTILADOR CPU WRAITH STEALTH                   */}
      {/* ============================================================== */}
      <DraggablePart
        code="CPU_COOLER"
        isInstalled={cpuCoolerInstalled}
        trayPosition={[-0.55, 0.05, 0.0]}
        installedPosition={[-0.08, 0.065, -0.06]}
        targetSocketPosition={[-0.08, 0.065, -0.06]}
        onSnap={() => installComponent('CPU_COOLER')}
      >
        {/* Bloque cilíndrico de aletas de aluminio extruido */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.052, 0.046, 0.045, 28]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Anillo de carenado exterior negro mate */}
        <mesh position={[0, 0.026, 0]}>
          <torusGeometry args={[0.05, 0.006, 12, 28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        {/* 4 Tornillos cautivos con resorte helicoidal en cruz */}
        {[
          [-0.038, -0.038],
          [0.038, -0.038],
          [-0.038, 0.038],
          [0.038, 0.038]
        ].map(([sx, sz], i) => (
          <group key={i} position={[sx, -0.005, sz]}>
            <mesh>
              <cylinderGeometry args={[0.004, 0.004, 0.035, 12]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.15} />
            </mesh>
            <mesh position={[0, 0.016, 0]}>
              <cylinderGeometry args={[0.0055, 0.0055, 0.008, 12]} />
              <meshStandardMaterial color="#64748b" metalness={0.85} />
            </mesh>
          </group>
        ))}
        {/* Conjunto de ventilador axial rotatorio (Gira en useFrame) */}
        <group ref={fanRef} position={[0, 0.025, 0]}>
          {/* Eje / Rodamiento central con emblema AMD grabado */}
          <mesh>
            <cylinderGeometry args={[0.016, 0.016, 0.008, 16]} />
            <meshStandardMaterial color="#090d16" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.0045, 0]}>
            <circleGeometry args={[0.014, 16]} rotation={[-Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* 7 Aspas aerodinámicas de perfil de presión estática */}
          {[0, 51.4, 102.8, 154.2, 205.6, 257.0, 308.4].map((deg, i) => (
            <mesh key={i} rotation={[0, (deg * Math.PI) / 180, 0.25]} position={[0.026, 0, 0]}>
              <boxGeometry args={[0.032, 0.002, 0.013]} />
              <meshStandardMaterial color="#1e293b" roughness={0.35} />
            </mesh>
          ))}
        </group>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 4. MEMORIAS RAM DDR4 DUAL CHANNEL (A2 y B2) CON ETIQUETA       */}
      {/* ============================================================== */}
      {/* Módulo RAM DDR4 #1 (Canal A2) */}
      <DraggablePart
        code="RAM_DDR4_SLOT_A2"
        isInstalled={ramA2Installed}
        trayPosition={[-0.55, 0.04, 0.16]}
        installedPosition={[0.089, 0.065, -0.06]}
        targetSocketPosition={[0.089, 0.065, -0.06]}
        onSnap={() => installComponent('RAM_DDR4_SLOT_A2')}
      >
        {/* Disipador de aluminio anodizado azul rey con cortes angulares */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.0065, 0.038, 0.21]} />
          <meshStandardMaterial color="#0284c7" metalness={0.78} roughness={0.22} />
        </mesh>
        {/* Cresta superior con rejillas de ventilación de calor */}
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[0.0075, 0.005, 0.21]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        {/* Peine inferior de contactos dorados con muesca descentrada */}
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.004, 0.005, 0.20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.1} />
        </mesh>
        {/* Etiqueta técnica oficial con código de barras y especificaciones */}
        <mesh position={[0.0034, -0.002, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.13, 0.026]} />
          <meshStandardMaterial map={ramTexture} roughness={0.3} />
        </mesh>
      </DraggablePart>

      {/* Módulo RAM DDR4 #2 (Canal B2 - Dual Channel) */}
      <DraggablePart
        code="RAM_DDR4_SLOT_B2"
        isInstalled={ramB2Installed}
        trayPosition={[-0.55, 0.04, 0.28]}
        installedPosition={[0.133, 0.065, -0.06]}
        targetSocketPosition={[0.133, 0.065, -0.06]}
        onSnap={() => installComponent('RAM_DDR4_SLOT_B2')}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.0065, 0.038, 0.21]} />
          <meshStandardMaterial color="#0284c7" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[0.0075, 0.005, 0.21]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.004, 0.005, 0.20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.1} />
        </mesh>
        <mesh position={[0.0034, -0.002, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.13, 0.026]} />
          <meshStandardMaterial map={ramTexture} roughness={0.3} />
        </mesh>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 5. UNIDAD SSD M.2 NVMe PCIe GEN4 (Samsung 980 PRO 1TB)        */}
      {/* ============================================================== */}
      <DraggablePart
        code="SSD_M2_NVME"
        isInstalled={ssdInstalled}
        trayPosition={[-0.55, 0.02, 0.40]}
        installedPosition={[-0.08, 0.02, 0.04]}
        targetSocketPosition={[-0.08, 0.02, 0.04]}
        onSnap={() => installComponent('SSD_M2_NVME')}
      >
        {/* PCB negro M.2 2280 */}
        <mesh castShadow>
          <boxGeometry args={[0.08, 0.0025, 0.022]} />
          <meshStandardMaterial color="#090d16" roughness={0.4} />
        </mesh>
        {/* Pines dorados M-Key */}
        <mesh position={[-0.039, 0, 0]}>
          <boxGeometry args={[0.003, 0.002, 0.02]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.1} />
        </mesh>
        {/* Superficie adhesiva con serigrafía SAMSUNG 980 PRO 1TB */}
        <mesh position={[0, 0.0015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.075, 0.02]} />
          <meshStandardMaterial map={ssdTexture} roughness={0.3} />
        </mesh>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 6. TARJETA GRÁFICA DEDICADA PCIe x16 (GEFORCE RTX 3060 12GB)   */}
      {/* ============================================================== */}
      <DraggablePart
        code="GPU_PCIE_X16"
        isInstalled={gpuInstalled}
        trayPosition={[0.55, 0.06, 0.05]}
        installedPosition={[-0.06, 0.065, 0.12]}
        targetSocketPosition={[-0.06, 0.065, 0.12]}
        onSnap={() => installComponent('GPU_PCIE_X16')}
      >
        {/* Cuerpo / Carenado de la GPU */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.075, 0.038]} />
          <meshStandardMaterial color="#18181b" roughness={0.35} metalness={0.35} />
        </mesh>
        {/* Chapa metálica trasera I/O con blindaje cromado */}
        <mesh position={[-0.125, 0, 0]}>
          <boxGeometry args={[0.006, 0.092, 0.042]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.12} />
        </mesh>
        {/* Conector dorado PCIe x16 con muesca */}
        <mesh position={[0.01, -0.04, 0]}>
          <boxGeometry args={[0.16, 0.008, 0.004]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.1} />
        </mesh>
        {/* Backplate superior texturizado con RTX 3060 y rejillas de ventilación */}
        <mesh position={[0, 0.0385, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.235, 0.036]} />
          <meshStandardMaterial map={gpuTexture} roughness={0.28} metalness={0.4} />
        </mesh>
        {/* Dos ventiladores axiales con aletas aerodinámicas */}
        {[-0.045, 0.055].map((fx, fi) => (
          <group key={fi} position={[fx, -0.002, 0.02]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 0.004, 18]} />
              <meshStandardMaterial color="#27272a" />
            </mesh>
            <mesh position={[0, 0, 0.003]} rotation={[0, 0, 0]}>
              <circleGeometry args={[0.01, 16]} />
              <meshStandardMaterial color="#22c55e" metalness={0.8} />
            </mesh>
          </group>
        ))}
      </DraggablePart>

      {/* ============================================================== */}
      {/* 7. BAHÍA DE MONTAJE DEL CHASIS PARA LA FUENTE DE PODER (PSU)   */}
      {/* ============================================================== */}
      {/* Base metálica con orificios de tornillos en el chasis */}
      <group position={[0.48, 0.008, -0.25]}>
        <mesh receiveShadow>
          <boxGeometry args={[0.185, 0.004, 0.165]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.5} />
        </mesh>
        {/* Guías de sujeción antivibración de goma */}
        {[-0.08, 0.08].map((gx, gi) => (
          <mesh key={gi} position={[gx, 0.003, 0]}>
            <boxGeometry args={[0.01, 0.004, 0.15]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* ============================================================== */}
      {/* 8. FUENTE DE PODER ATX 650W 80+ GOLD (ARRASTRABLE Y MONTABLE)  */}
      {/* ============================================================== */}
      <DraggablePart
        code="MOUNT_PSU"
        isInstalled={psuMounted}
        trayPosition={[0.62, 0.06, 0.30]}
        installedPosition={[0.48, 0.06, -0.25]}
        targetSocketPosition={[0.48, 0.06, -0.25]}
        onSnap={() => installComponent('MOUNT_PSU')}
      >
        {/* Chasis de acero negro electrostático */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.18, 0.105, 0.16]} />
          <meshStandardMaterial color="#090d16" roughness={0.35} metalness={0.6} />
        </mesh>

        {/* Rejilla de ventilador superior 120mm con aro y centro dorado */}
        <mesh position={[0, 0.0535, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.012, 0.052, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.2} wireframe />
        </mesh>
        <mesh position={[0, 0.0536, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.016, 20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.15} />
        </mesh>

        {/* Panel lateral con la etiqueta técnica de voltajes y certificación 80+ Gold */}
        <mesh position={[0, 0, 0.081]} rotation={[0, 0, 0]}>
          <planeGeometry args={[0.17, 0.095]} />
          <meshStandardMaterial map={psuTexture} roughness={0.32} />
        </mesh>

        {/* Panel trasero: Enchufe de corriente alterna C14 e Interruptor I/O */}
        <group position={[0.091, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          {/* Malla alveolar de ventilación trasera */}
          <mesh position={[0, 0, 0]}>
            <planeGeometry args={[0.14, 0.085]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} wireframe />
          </mesh>
          {/* Conector IEC C14 para cable interlock */}
          <mesh position={[-0.04, -0.015, 0.002]}>
            <boxGeometry args={[0.024, 0.02, 0.005]} />
            <meshStandardMaterial color="#020617" />
          </mesh>
          {/* Interruptor basculante rojo (Rocker switch) */}
          <mesh position={[0.04, -0.015, 0.002]}>
            <boxGeometry args={[0.015, 0.022, 0.006]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
        </group>

        {/* Panel frontal: Conectores modulares de salida para cables */}
        <group position={[-0.091, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          {/* Sockets modulares plásticos */}
          {[-0.04, -0.01, 0.02, 0.05].map((mx, mi) => (
            <mesh key={mi} position={[mx, -0.01, 0.002]}>
              <boxGeometry args={[0.022, 0.016, 0.006]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
          ))}
        </group>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 9. CABLE DE ALIMENTACIÓN PRINCIPAL ATX 24 PINES                */}
      {/* ============================================================== */}
      <DraggablePart
        code="PSU_ATX_24PIN"
        isInstalled={atx24Connected}
        trayPosition={[0.38, 0.03, -0.08]}
        installedPosition={[0.22, 0.03, 0.06]}
        targetSocketPosition={[0.22, 0.03, 0.06]}
        onSnap={() => installComponent('PSU_ATX_24PIN')}
      >
        <group>
          {/* Conector de 24 pines con traba de seguridad */}
          <mesh castShadow>
            <boxGeometry args={[0.026, 0.025, 0.11]} />
            <meshStandardMaterial
              color={atx24Connected ? '#0f172a' : '#0284c7'}
              roughness={0.3}
              metalness={0.2}
            />
          </mesh>
          {/* Pestaña de bloqueo exterior */}
          <mesh position={[0.014, 0.002, 0]}>
            <boxGeometry args={[0.004, 0.012, 0.024]} />
            <meshStandardMaterial color="#38bdf8" />
          </mesh>
          {/* Mazo de 24 cables trenzados en malla negra (Sleeving) */}
          <mesh position={[0.04, -0.004, 0]} rotation={[0, 0, Math.PI / 4]}>
            <cylinderGeometry args={[0.014, 0.014, 0.07, 12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
        </group>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 10. CABLE DE ALIMENTACIÓN AUXILIAR CPU EPS 12V (8 PINES)       */}
      {/* ============================================================== */}
      <DraggablePart
        code="PSU_EPS_8PIN"
        isInstalled={eps8Connected}
        trayPosition={[0.38, 0.03, -0.26]}
        installedPosition={[-0.20, 0.03, -0.26]}
        targetSocketPosition={[-0.20, 0.03, -0.26]}
        onSnap={() => installComponent('PSU_EPS_8PIN')}
      >
        <group>
          {/* Cabezal de 8 pines (4+4) */}
          <mesh castShadow>
            <boxGeometry args={[0.042, 0.025, 0.025]} />
            <meshStandardMaterial
              color={eps8Connected ? '#0f172a' : '#f59e0b'}
              roughness={0.3}
              metalness={0.2}
            />
          </mesh>
          {/* Traba plástica superior */}
          <mesh position={[0, 0.014, 0]}>
            <boxGeometry args={[0.016, 0.004, 0.008]} />
            <meshStandardMaterial color="#fbbf24" />
          </mesh>
          {/* Cables amarillo/negro de 12V y tierra */}
          <mesh position={[0, -0.004, -0.03]} rotation={[Math.PI / 4, 0, 0]}>
            <cylinderGeometry args={[0.009, 0.009, 0.05, 10]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      </DraggablePart>
    </group>
  );
}
