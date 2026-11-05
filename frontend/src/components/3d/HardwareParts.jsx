// frontend/src/components/3d/HardwareParts.jsx
import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useAssemblyStore } from '../../store/useAssemblyStore';

/**
 * Componente envoltorio que implementa Drag-and-Drop 3D magnético con Snap-to-Socket
 */
function DraggablePart({
  code,
  isInstalled,
  trayPosition,
  installedPosition,
  targetSocketPosition,
  snapDistance = 0.14,
  onSnap,
  children
}) {
  const { activeStepIndex, steps, setIsDragging } = useAssemblyStore();
  const currentStep = steps[activeStepIndex];
  const isCurrentStep = currentStep?.code === code;

  const [pos, setPos] = useState(trayPosition);
  const [isHeld, setIsHeld] = useState(false);
  const [inSnapRange, setInSnapRange] = useState(false);

  // Plano horizontal de arrastre a altura de trabajo
  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.06), []);

  const handlePointerDown = (e) => {
    if (isInstalled) return;
    e.stopPropagation();
    setIsHeld(true);
    setIsDragging(true, code);
    document.body.style.cursor = 'grabbing';
  };

  const handlePointerMove = (e) => {
    if (!isHeld) return;
    e.stopPropagation();

    const intersection = new THREE.Vector3();
    e.ray.intersectPlane(dragPlane, intersection);

    if (intersection) {
      // Limitar el arrastre al área de la mesa de trabajo
      const clampedX = Math.max(-0.9, Math.min(0.9, intersection.x));
      const clampedZ = Math.max(-0.6, Math.min(0.6, intersection.z));

      setPos([clampedX, 0.065, clampedZ]);

      // Distancia euclidiana 2D en plano horizontal X-Z hacia el socket objetivo
      const dist = Math.hypot(
        clampedX - targetSocketPosition[0],
        clampedZ - targetSocketPosition[2]
      );

      setInSnapRange(dist < snapDistance);
    }
  };

  const handlePointerUp = (e) => {
    if (!isHeld) return;
    e.stopPropagation();

    setIsHeld(false);
    setIsDragging(false, null);
    document.body.style.cursor = 'auto';

    const dist = Math.hypot(
      pos[0] - targetSocketPosition[0],
      pos[2] - targetSocketPosition[2]
    );

    if (dist < snapDistance && isCurrentStep) {
      // Snap magnético exitoso
      onSnap();
      setPos(trayPosition);
      setInSnapRange(false);
    } else {
      // Si se suelta cerca pero fuera de secuencia o sin abrir la palanca, invoca para dar feedback pedagógico
      if (dist < snapDistance) {
        onSnap();
      }
      // Retorno elástico suave a la bandeja
      setPos(trayPosition);
      setInSnapRange(false);
    }
  };

  const currentCoords = isInstalled ? installedPosition : isHeld ? pos : trayPosition;

  return (
    <>
      <group
        position={currentCoords}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onClick={(e) => {
          // Soporta también 1-clic directo como método alternativo
          if (!isInstalled && !isHeld) {
            e.stopPropagation();
            onSnap();
          }
        }}
        onPointerOver={() => {
          if (!isInstalled) document.body.style.cursor = isHeld ? 'grabbing' : 'grab';
        }}
        onPointerOut={() => {
          if (!isHeld) document.body.style.cursor = 'auto';
        }}
      >
        {children}

        {/* Indicador 3D mientras se arrastra */}
        {isHeld && (
          <Billboard position={[0, 0.08, 0]}>
            <mesh>
              <planeGeometry args={[0.24, 0.038]} />
              <meshBasicMaterial color={inSnapRange ? '#10b981' : '#0284c7'} transparent opacity={0.9} />
            </mesh>
            <Text fontSize={0.012} color="#ffffff" fontWeight="bold" anchorX="center" anchorY="middle">
              {inSnapRange ? '🎯 ¡SOLTAR PARA ENCAJAR!' : '✋ Arrastrando pieza...'}
            </Text>
          </Billboard>
        )}
      </group>

      {/* Diana / Halo de Encaje Magnético (Snap Target Halo) en el zócalo de la placa base */}
      {isCurrentStep && !isInstalled && (
        <group position={[targetSocketPosition[0], 0.015, targetSocketPosition[2]]}>
          {/* Anillo de advertencia o confirmación de proximidad */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.045, 0.055, 32]} />
            <meshBasicMaterial
              color={inSnapRange ? '#10b981' : '#38bdf8'}
              transparent
              opacity={inSnapRange ? 0.95 : 0.6}
            />
          </mesh>

          {/* Cartel flotante sobre el zócalo objetivo */}
          <Billboard position={[0, 0.06, 0]}>
            <Float speed={3} rotationIntensity={0} floatIntensity={0.6}>
              <mesh>
                <planeGeometry args={[0.26, 0.038]} />
                <meshBasicMaterial color={inSnapRange ? '#10b981' : '#0284c7'} transparent opacity={0.9} />
              </mesh>
              <Text fontSize={0.011} color="#ffffff" fontWeight="bold" anchorX="center" anchorY="middle">
                {inSnapRange ? '🎯 ¡RANGO SNAP ALCANZADO!' : '📍 ARRASTRA LA PIEZA AQUÍ'}
              </Text>
            </Float>
          </Billboard>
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
    atx24Connected,
    eps8Connected,
    installComponent,
    applyThermalPaste
  } = useAssemblyStore();

  const fanRef = useRef();

  useFrame((state, delta) => {
    if (fanRef.current && cpuCoolerInstalled) {
      fanRef.current.rotation.y += delta * 6;
    }
  });

  return (
    <group>
      {/* ============================================================== */}
      {/* 1. CPU AMD RYZEN x64 (Arrastrable con Pin 1 y Difusor Metálico) */}
      {/* ============================================================== */}
      <DraggablePart
        code="CPU_AM4"
        isInstalled={cpuInserted}
        trayPosition={[-0.55, 0.02, -0.25]}
        installedPosition={[-0.08, 0.022, -0.06]}
        targetSocketPosition={[-0.08, 0.022, -0.06]}
        onSnap={() => installComponent('CPU_AM4')}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.075, 0.003, 0.075]} />
          <meshStandardMaterial color="#15803d" roughness={0.3} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.003, 0]} castShadow>
          <boxGeometry args={[0.065, 0.004, 0.065]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
        </mesh>
        {/* Marcador de Pin 1 (Triángulo dorado) */}
        <mesh position={[-0.03, 0.0055, 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.0055, 3]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.8} />
        </mesh>
        <Text
          position={[0, 0.0055, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.007}
          color="#334155"
          anchorX="center"
        >
          AMD RYZEN 7 • x64
        </Text>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 2. JERINGA DE PASTA TÉRMICA Y GOTA SOBRE EL IHS                */}
      {/* ============================================================== */}
      {thermalPasteApplied && (
        <mesh position={[-0.08, 0.027, -0.06]}>
          <sphereGeometry args={[0.008, 16, 16]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.3} />
        </mesh>
      )}

      <DraggablePart
        code="THERMAL_PASTE"
        isInstalled={thermalPasteApplied}
        trayPosition={[-0.55, 0.025, -0.12]}
        installedPosition={[-0.08, 0.027, -0.06]}
        targetSocketPosition={[-0.08, 0.027, -0.06]}
        onSnap={applyThermalPaste}
      >
        <group rotation={[0, 0, Math.PI / 6]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.006, 0.006, 0.09, 12]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.3} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.0015, 0.0015, 0.02, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
          <Text position={[0, 0.02, 0.03]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.01} color="#38bdf8">
            Pasta Térmica
          </Text>
        </group>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 3. DISIPADOR Y VENTILADOR CPU WRAITH                           */}
      {/* ============================================================== */}
      <DraggablePart
        code="CPU_COOLER"
        isInstalled={cpuCoolerInstalled}
        trayPosition={[-0.55, 0.05, 0.02]}
        installedPosition={[-0.08, 0.065, -0.06]}
        targetSocketPosition={[-0.08, 0.065, -0.06]}
        onSnap={() => installComponent('CPU_COOLER')}
      >
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.05, 0.045, 0.045, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.026, 0]}>
          <torusGeometry args={[0.048, 0.006, 8, 24]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <group ref={fanRef} position={[0, 0.025, 0]}>
          <mesh>
            <cylinderGeometry args={[0.015, 0.015, 0.006, 12]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {[0, 60, 120, 180, 240, 300].map((deg, i) => (
            <mesh key={i} rotation={[0, (deg * Math.PI) / 180, 0.2]} position={[0.025, 0, 0]}>
              <boxGeometry args={[0.03, 0.002, 0.012]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          ))}
        </group>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 4. MEMORIAS RAM DDR4 DUAL CHANNEL (A2 y B2)                    */}
      {/* ============================================================== */}
      {/* RAM DDR4 #1 en Slot A2 */}
      <DraggablePart
        code="RAM_DDR4_SLOT_A2"
        isInstalled={ramA2Installed}
        trayPosition={[-0.55, 0.04, 0.16]}
        installedPosition={[0.089, 0.065, -0.06]}
        targetSocketPosition={[0.089, 0.065, -0.06]}
        onSnap={() => installComponent('RAM_DDR4_SLOT_A2')}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.006, 0.038, 0.21]} />
          <meshStandardMaterial color="#0284c7" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.004, 0.005, 0.20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
        </mesh>
        <Text position={[0.005, 0.008, 0]} rotation={[0, Math.PI / 2, 0]} fontSize={0.008} color="#ffffff">
          DDR4 3200MHz 16GB
        </Text>
      </DraggablePart>

      {/* RAM DDR4 #2 en Slot B2 */}
      <DraggablePart
        code="RAM_DDR4_SLOT_B2"
        isInstalled={ramB2Installed}
        trayPosition={[-0.55, 0.04, 0.28]}
        installedPosition={[0.133, 0.065, -0.06]}
        targetSocketPosition={[0.133, 0.065, -0.06]}
        onSnap={() => installComponent('RAM_DDR4_SLOT_B2')}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.006, 0.038, 0.21]} />
          <meshStandardMaterial color="#0284c7" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.004, 0.005, 0.20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
        </mesh>
        <Text position={[0.005, 0.008, 0]} rotation={[0, Math.PI / 2, 0]} fontSize={0.008} color="#ffffff">
          DDR4 3200MHz 16GB
        </Text>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 5. SSD M.2 NVMe (PCIe Gen4)                                   */}
      {/* ============================================================== */}
      <DraggablePart
        code="SSD_M2_NVME"
        isInstalled={ssdInstalled}
        trayPosition={[-0.55, 0.02, 0.40]}
        installedPosition={[-0.08, 0.02, 0.04]}
        targetSocketPosition={[-0.08, 0.02, 0.04]}
        onSnap={() => installComponent('SSD_M2_NVME')}
      >
        <mesh castShadow>
          <boxGeometry args={[0.08, 0.003, 0.022]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[-0.02, 0.002, 0]}>
          <boxGeometry args={[0.014, 0.002, 0.014]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
        <mesh position={[0.015, 0.002, 0]}>
          <boxGeometry args={[0.035, 0.002, 0.016]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <Text position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.006} color="#38bdf8">
          NVMe M.2 1TB
        </Text>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 6. TARJETA GRÁFICA DEDICADA PCIe x16 (GPU)                    */}
      {/* ============================================================== */}
      <DraggablePart
        code="GPU_PCIE_X16"
        isInstalled={gpuInstalled}
        trayPosition={[0.48, 0.06, 0.18]}
        installedPosition={[-0.06, 0.065, 0.12]}
        targetSocketPosition={[-0.06, 0.065, 0.12]}
        onSnap={() => installComponent('GPU_PCIE_X16')}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.075, 0.035]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.4} />
        </mesh>
        <mesh position={[-0.125, 0, 0]}>
          <boxGeometry args={[0.006, 0.09, 0.04]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
        </mesh>
        <mesh position={[-0.04, 0, 0.018]}>
          <cylinderGeometry args={[0.025, 0.025, 0.004, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0.05, 0, 0.018]}>
          <cylinderGeometry args={[0.025, 0.025, 0.004, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <Text position={[0, 0.025, 0.02]} fontSize={0.01} color="#38bdf8">
          RADEON RX 64-BIT
        </Text>
      </DraggablePart>

      {/* ============================================================== */}
      {/* 7. FUENTE DE PODER ATX Y CABLES 24P / 8P                      */}
      {/* ============================================================== */}
      <group position={[0.48, 0.06, -0.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.18, 0.11, 0.16]} />
          <meshStandardMaterial color="#090d16" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.056, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.002, 16]} />
          <meshStandardMaterial color="#334155" wireframe />
        </mesh>
        <Text position={[0, 0, 0.082]} fontSize={0.01} color="#f59e0b">
          PSU 650W 80+ GOLD
        </Text>
      </group>

      {/* Cable ATX 24 Pines */}
      <DraggablePart
        code="PSU_ATX_24PIN"
        isInstalled={atx24Connected}
        trayPosition={[0.36, 0.03, -0.12]}
        installedPosition={[0.22, 0.03, 0.06]}
        targetSocketPosition={[0.22, 0.03, 0.06]}
        onSnap={() => installComponent('PSU_ATX_24PIN')}
      >
        <mesh castShadow>
          <boxGeometry args={[0.025, 0.025, 0.11]} />
          <meshStandardMaterial color={atx24Connected ? '#1e293b' : '#38bdf8'} />
        </mesh>
      </DraggablePart>

      {/* Cable EPS 8 Pines (CPU 12V) */}
      <DraggablePart
        code="PSU_EPS_8PIN"
        isInstalled={eps8Connected}
        trayPosition={[0.36, 0.03, -0.28]}
        installedPosition={[-0.20, 0.03, -0.26]}
        targetSocketPosition={[-0.20, 0.03, -0.26]}
        onSnap={() => installComponent('PSU_EPS_8PIN')}
      >
        <mesh castShadow>
          <boxGeometry args={[0.04, 0.025, 0.025]} />
          <meshStandardMaterial color={eps8Connected ? '#1e293b' : '#f59e0b'} />
        </mesh>
      </DraggablePart>
    </group>
  );
}
