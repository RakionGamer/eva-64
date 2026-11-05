// frontend/src/components/3d/HardwareParts.jsx
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useAssemblyStore } from '../../store/useAssemblyStore';

export function HardwareParts() {
  const {
    activeStepIndex,
    steps,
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

  const currentStep = steps[activeStepIndex];
  const fanRef = useRef();

  // Animación del ventilador cuando el cooler está montado
  useFrame((state, delta) => {
    if (fanRef.current && cpuCoolerInstalled) {
      fanRef.current.rotation.y += delta * 4;
    }
  });

  return (
    <group>
      {/* ============================================================== */}
      {/* 1. CPU AMD RYZEN x64 (Con Pin 1 y Difusor Metálico IHS)         */}
      {/* ============================================================== */}
      <group
        position={cpuInserted ? [0.10, 0.022, -0.06] : [-0.7, 0.02, -0.32]}
        onClick={(e) => {
          e.stopPropagation();
          if (!cpuInserted) installComponent('CPU_AM4');
        }}
        onPointerOver={() => { if (!cpuInserted) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        {/* Sustrato verde de la CPU */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.075, 0.003, 0.075]} />
          <meshStandardMaterial color="#15803d" roughness={0.3} metalness={0.1} />
        </mesh>
        {/* Difusor térmico niquelado IHS (Integrated Heat Spreader) */}
        <mesh position={[0, 0.003, 0]} castShadow>
          <boxGeometry args={[0.065, 0.004, 0.065]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
        </mesh>
        {/* Marcador de Pin 1 (Triángulo dorado en la esquina) */}
        <mesh position={[-0.03, 0.0055, 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.005, 3]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.6} />
        </mesh>
        {/* Leyenda grabada en láser sobre el IHS */}
        <Text
          position={[0, 0.0055, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.007}
          color="#334155"
          anchorX="center"
        >
          AMD RYZEN 7 • 64-BIT
        </Text>

        {!cpuInserted && (
          <Text
            position={[0, 0.02, 0.05]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.012}
            color={currentStep?.code === 'CPU_AM4' ? '#22c55e' : '#94a3b8'}
          >
            CPU Ryzen (Pin 1)
          </Text>
        )}
      </group>

      {/* ============================================================== */}
      {/* 2. JERINGA DE PASTA TÉRMICA Y GOTA SOBRE EL IHS                */}
      {/* ============================================================== */}
      {/* Gota de compuesto térmico sobre el IHS */}
      {thermalPasteApplied && (
        <mesh position={[0.10, 0.028, -0.06]}>
          <sphereGeometry args={[0.008, 12, 12]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.3} />
        </mesh>
      )}

      {/* Jeringa de aplicación en la bandeja de herramientas */}
      <group
        position={[-0.7, 0.025, -0.18]}
        rotation={[0, 0, Math.PI / 6]}
        onClick={(e) => {
          e.stopPropagation();
          applyThermalPaste();
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.006, 0.006, 0.09, 12]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.0015, 0.0015, 0.02, 8]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} />
        </mesh>
        <Text
          position={[0, 0.02, 0.03]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.01}
          color={currentStep?.code === 'THERMAL_PASTE' ? '#22c55e' : '#94a3b8'}
        >
          Pasta Térmica
        </Text>
      </group>

      {/* ============================================================== */}
      {/* 3. DISIPADOR Y VENTILADOR CPU (Cooler Wraith Stealth)          */}
      {/* ============================================================== */}
      <group
        position={cpuCoolerInstalled ? [0.10, 0.065, -0.06] : [-0.7, 0.05, -0.02]}
        onClick={(e) => {
          e.stopPropagation();
          if (!cpuCoolerInstalled) installComponent('CPU_COOLER');
        }}
        onPointerOver={() => { if (!cpuCoolerInstalled) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        {/* Base y aletas cilíndricas de aluminio */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.05, 0.045, 0.045, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
        {/* Marco circular del ventilador */}
        <mesh position={[0, 0.026, 0]}>
          <torusGeometry args={[0.048, 0.006, 8, 24]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Aspas giratorias del ventilador */}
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
        {!cpuCoolerInstalled && (
          <Text
            position={[0, 0.04, 0.06]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.011}
            color={currentStep?.code === 'CPU_COOLER' ? '#22c55e' : '#94a3b8'}
          >
            Disipador CPU + FAN
          </Text>
        )}
      </group>

      {/* ============================================================== */}
      {/* 4. MÓDULOS DE MEMORIA RAM DDR4 (Dual Channel A2 y B2)           */}
      {/* ============================================================== */}
      {/* Módulo 1 (DDR4 A2) */}
      <group
        position={ramA2Installed ? [0.269, 0.065, -0.06] : [-0.7, 0.04, 0.14]}
        rotation={[0, 0, ramA2Installed ? 0 : Math.PI / 8]}
        onClick={(e) => {
          e.stopPropagation();
          if (!ramA2Installed) installComponent('RAM_DDR4_SLOT_A2');
        }}
        onPointerOver={() => { if (!ramA2Installed) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        {/* Disipador de aluminio negro de la RAM */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.006, 0.038, 0.21]} />
          <meshStandardMaterial color="#0284c7" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Contactos dorados inferiores con muesca central desplazada */}
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.004, 0.005, 0.20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
        </mesh>
        <Text
          position={[0.005, 0.008, 0]}
          rotation={[0, Math.PI / 2, 0]}
          fontSize={0.008}
          color="#ffffff"
          anchorX="center"
        >
          DDR4 3200MHz 16GB
        </Text>
        {!ramA2Installed && (
          <Text
            position={[0, 0.03, 0.12]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.011}
            color={currentStep?.code === 'RAM_DDR4_SLOT_A2' ? '#22c55e' : '#94a3b8'}
          >
            RAM DDR4 #1 (Canal A2)
          </Text>
        )}
      </group>

      {/* Módulo 2 (DDR4 B2 - Dual Channel) */}
      <group
        position={ramB2Installed ? [0.313, 0.065, -0.06] : [-0.7, 0.04, 0.28]}
        rotation={[0, 0, ramB2Installed ? 0 : Math.PI / 8]}
        onClick={(e) => {
          e.stopPropagation();
          if (!ramB2Installed) installComponent('RAM_DDR4_SLOT_B2');
        }}
        onPointerOver={() => { if (!ramB2Installed) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.006, 0.038, 0.21]} />
          <meshStandardMaterial color="#0284c7" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.004, 0.005, 0.20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
        </mesh>
        <Text
          position={[0.005, 0.008, 0]}
          rotation={[0, Math.PI / 2, 0]}
          fontSize={0.008}
          color="#ffffff"
          anchorX="center"
        >
          DDR4 3200MHz 16GB
        </Text>
        {!ramB2Installed && (
          <Text
            position={[0, 0.03, 0.12]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.011}
            color={currentStep?.code === 'RAM_DDR4_SLOT_B2' ? '#22c55e' : '#94a3b8'}
          >
            RAM DDR4 #2 (Canal B2)
          </Text>
        )}
      </group>

      {/* ============================================================== */}
      {/* 5. SSD M.2 NVMe (PCIe Gen4)                                   */}
      {/* ============================================================== */}
      <group
        position={ssdInstalled ? [0.11, 0.02, 0.04] : [-0.7, 0.02, 0.42]}
        onClick={(e) => {
          e.stopPropagation();
          if (!ssdInstalled) installComponent('SSD_M2_NVME');
        }}
        onPointerOver={() => { if (!ssdInstalled) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        {/* PCB negro del SSD M.2 2280 */}
        <mesh castShadow>
          <boxGeometry args={[0.08, 0.003, 0.022]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Chip Controlador PCIe */}
        <mesh position={[-0.02, 0.002, 0]}>
          <boxGeometry args={[0.014, 0.002, 0.014]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
        {/* Chips NAND Flash */}
        <mesh position={[0.015, 0.002, 0]}>
          <boxGeometry args={[0.035, 0.002, 0.016]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <Text
          position={[0, 0.005, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.006}
          color="#38bdf8"
        >
          NVMe M.2 1TB
        </Text>
        {!ssdInstalled && (
          <Text
            position={[0, 0.02, 0.02]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.011}
            color={currentStep?.code === 'SSD_M2_NVME' ? '#22c55e' : '#94a3b8'}
          >
            SSD M.2 NVMe
          </Text>
        )}
      </group>

      {/* ============================================================== */}
      {/* 6. TARJETA GRÁFICA DEDICADA PCIe x16 (GPU)                    */}
      {/* ============================================================== */}
      <group
        position={gpuInstalled ? [0.11, 0.065, 0.12] : [0.75, 0.06, 0.2]}
        rotation={[0, gpuInstalled ? 0 : Math.PI / 4, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (!gpuInstalled) installComponent('GPU_PCIE_X16');
        }}
        onPointerOver={() => { if (!gpuInstalled) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        {/* Chasis y difusor de la GPU */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.075, 0.035]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.4} />
        </mesh>
        {/* Chapa metálica trasera I/O bracket */}
        <mesh position={[-0.125, 0, 0]}>
          <boxGeometry args={[0.006, 0.09, 0.04]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
        </mesh>
        {/* Ventiladores dobles */}
        <mesh position={[-0.04, 0, 0.018]}>
          <cylinderGeometry args={[0.025, 0.025, 0.004, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0.05, 0, 0.018]}>
          <cylinderGeometry args={[0.025, 0.025, 0.004, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <Text
          position={[0, 0.025, 0.02]}
          fontSize={0.01}
          color="#38bdf8"
        >
          RADEON RX 64-BIT
        </Text>
        {!gpuInstalled && (
          <Text
            position={[0, 0.06, 0]}
            fontSize={0.013}
            color={currentStep?.code === 'GPU_PCIE_X16' ? '#22c55e' : '#94a3b8'}
          >
            GPU PCIe x16
          </Text>
        )}
      </group>

      {/* ============================================================== */}
      {/* 7. FUENTE DE PODER ATX Y CABLES 24P / 8P                      */}
      {/* ============================================================== */}
      {/* Chasis de la Fuente de Alimentación */}
      <group position={[0.75, 0.06, -0.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.18, 0.11, 0.16]} />
          <meshStandardMaterial color="#090d16" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* Rejilla del ventilador de la PSU */}
        <mesh position={[0, 0.056, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.002, 16]} />
          <meshStandardMaterial color="#334155" wireframe />
        </mesh>
        <Text
          position={[0, 0, 0.082]}
          fontSize={0.01}
          color="#f59e0b"
        >
          PSU 650W 80+ GOLD
        </Text>
      </group>

      {/* Cable ATX 24 Pines */}
      <group
        position={atx24Connected ? [0.37, 0.03, 0.06] : [0.65, 0.03, -0.12]}
        onClick={(e) => {
          e.stopPropagation();
          if (!atx24Connected) installComponent('PSU_ATX_24PIN');
        }}
        onPointerOver={() => { if (!atx24Connected) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.025, 0.025, 0.11]} />
          <meshStandardMaterial color={atx24Connected ? '#1e293b' : '#38bdf8'} />
        </mesh>
        {!atx24Connected && (
          <Text
            position={[0, 0.025, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.011}
            color={currentStep?.code === 'PSU_ATX_24PIN' ? '#22c55e' : '#94a3b8'}
          >
            Cable ATX 24P
          </Text>
        )}
      </group>

      {/* Cable EPS 8 Pines (CPU 12V) */}
      <group
        position={eps8Connected ? [-0.03, 0.03, -0.26] : [0.65, 0.03, -0.36]}
        onClick={(e) => {
          e.stopPropagation();
          if (!eps8Connected) installComponent('PSU_EPS_8PIN');
        }}
        onPointerOver={() => { if (!eps8Connected) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.04, 0.025, 0.025]} />
          <meshStandardMaterial color={eps8Connected ? '#1e293b' : '#f59e0b'} />
        </mesh>
        {!eps8Connected && (
          <Text
            position={[0, 0.025, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.011}
            color={currentStep?.code === 'PSU_EPS_8PIN' ? '#22c55e' : '#94a3b8'}
          >
            Cable EPS 8P (CPU)
          </Text>
        )}
      </group>
    </group>
  );
}
