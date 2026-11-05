// frontend/src/components/3d/Motherboard.jsx
import React, { useRef } from 'react';
import { useAssemblyStore } from '../../store/useAssemblyStore';
import { Text } from '@react-three/drei';

export function Motherboard() {
  const {
    socketLeverOpen,
    toggleSocketLever,
    ramA2LatchOpen,
    ramB2LatchOpen,
    toggleRamLatch,
    activeStepIndex,
    steps
  } = useAssemblyStore();

  const currentStep = steps[activeStepIndex];

  return (
    <group position={[0.15, 0, 0]}>
      {/* 1. PCB Principal Placa Base ATX (305mm x 244mm aproximado en escala) */}
      <mesh receiveShadow castShadow position={[0, 0.008, 0]}>
        <boxGeometry args={[0.55, 0.008, 0.65]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Título serigrafiado en la placa */}
      <Text
        position={[0.08, 0.013, 0.28]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.018}
        color="#38bdf8"
        anchorX="center"
      >
        EVA-64 ARCHITECTURE • AM4 PRO-VDH
      </Text>

      {/* ============================================================== */}
      {/* 2. ZÓCALO DE CPU (AMD Socket AM4 ZIF con 1331 contactos)        */}
      {/* ============================================================== */}
      <group position={[-0.05, 0.014, -0.06]}>
        {/* Carcasa plástica del zócalo AM4 */}
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.11, 0.012, 0.11]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} metalness={0.1} />
        </mesh>

        {/* Rejilla de orificios ZIF (1331 pines) */}
        <mesh position={[0, 0.0065, 0]}>
          <boxGeometry args={[0.09, 0.001, 0.09]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>

        {/* Indicador de Pin 1 (Triángulo dorado en esquina de referencia) */}
        <mesh position={[-0.042, 0.0075, 0.042]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.006, 3]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.5} />
        </mesh>

        <Text
          position={[-0.042, 0.008, 0.056]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.007}
          color="#f59e0b"
          anchorX="center"
        >
          PIN 1
        </Text>

        {/* Palanca metálica lateral de retención ZIF */}
        <group
          position={[0.06, 0.002, 0]}
          rotation={[0, 0, socketLeverOpen ? Math.PI / 2.2 : 0]} // Se levanta a ~90°
          onClick={(e) => {
            e.stopPropagation();
            toggleSocketLever();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          {/* Brazo metálico de la palanca */}
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.002, 0.002, 0.11, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Pomo de agarre de la palanca */}
          <mesh position={[0, 0.105, 0]}>
            <sphereGeometry args={[0.004, 8, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
          </mesh>

          {/* Rótulo interactivo si es el paso activo */}
          {(currentStep?.code === 'CPU_SOCKET_OPEN' || currentStep?.code === 'CPU_SOCKET_LOCK') && (
            <Text
              position={[0.02, 0.05, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.012}
              color="#22c55e"
              anchorX="left"
            >
              {socketLeverOpen ? '◄ Clic para Cerrar Palanca' : '◄ Clic para Abrir Palanca'}
            </Text>
          )}
        </group>
      </group>

      {/* ============================================================== */}
      {/* 3. SLOTS DE MEMORIA DDR4 (Canal A1, A2, B1, B2)               */}
      {/* ============================================================== */}
      <group position={[0.13, 0.014, -0.06]}>
        {[
          { label: 'DIMM_A1', offset: -0.033, color: '#1e293b' },
          { label: 'DIMM_A2', offset: -0.011, color: '#0284c7', interactive: true, slotKey: 'A2', isOpen: ramA2LatchOpen },
          { label: 'DIMM_B1', offset: 0.011, color: '#1e293b' },
          { label: 'DIMM_B2', offset: 0.033, color: '#0284c7', interactive: true, slotKey: 'B2', isOpen: ramB2LatchOpen }
        ].map((slot, idx) => (
          <group key={idx} position={[slot.offset, 0, 0]}>
            {/* Cuerpo del zócalo DDR4 */}
            <mesh receiveShadow castShadow>
              <boxGeometry args={[0.012, 0.012, 0.22]} />
              <meshStandardMaterial color={slot.color} roughness={0.3} metalness={0.1} />
            </mesh>

            {/* Ranura central interna y muesca asimétrica */}
            <mesh position={[0, 0.0065, 0]}>
              <boxGeometry args={[0.003, 0.001, 0.20]} />
              <meshStandardMaterial color="#000000" />
            </mesh>
            {/* Clavija de la muesca desfasada */}
            <mesh position={[0, 0.007, 0.018]}>
              <boxGeometry args={[0.0035, 0.002, 0.006]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>

            {/* Rótulo de Serigrafía */}
            <Text
              position={[0, 0.007, 0.12]}
              rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
              fontSize={0.007}
              color="#94a3b8"
              anchorX="center"
            >
              {slot.label}
            </Text>

            {/* Pestillo mecánico de retención superior */}
            {slot.interactive && (
              <group
                position={[0, 0.006, -0.105]}
                rotation={[slot.isOpen ? -0.45 : 0, 0, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleRamLatch(slot.slotKey);
                }}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                onPointerOut={() => { document.body.style.cursor = 'auto'; }}
              >
                <mesh position={[0, 0.004, 0]}>
                  <boxGeometry args={[0.01, 0.012, 0.008]} />
                  <meshStandardMaterial color={slot.isOpen ? '#22c55e' : '#e2e8f0'} />
                </mesh>
              </group>
            )}

            {/* Pestillo mecánico de retención inferior */}
            {slot.interactive && (
              <group
                position={[0, 0.006, 0.105]}
                rotation={[slot.isOpen ? 0.45 : 0, 0, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleRamLatch(slot.slotKey);
                }}
              >
                <mesh position={[0, 0.004, 0]}>
                  <boxGeometry args={[0.01, 0.012, 0.008]} />
                  <meshStandardMaterial color={slot.isOpen ? '#22c55e' : '#e2e8f0'} />
                </mesh>
              </group>
            )}
          </group>
        ))}
      </group>

      {/* ============================================================== */}
      {/* 4. RANURA PCIe 4.0 x16 PRINCIPAL (Tarjeta Gráfica)             */}
      {/* ============================================================== */}
      <group position={[-0.04, 0.014, 0.12]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.22, 0.012, 0.014]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.0065, 0]}>
          <boxGeometry args={[0.20, 0.001, 0.004]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
        {/* Seguro posterior de la ranura PCIe */}
        <mesh position={[0.105, 0.007, 0]}>
          <boxGeometry args={[0.014, 0.014, 0.018]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
        <Text
          position={[0, 0.007, 0.018]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.008}
          color="#38bdf8"
        >
          PCIe 4.0 x16 (Líneas CPU Directas)
        </Text>
      </group>

      {/* ============================================================== */}
      {/* 5. RANURA M.2 NVMe PCIe x4 (Almacenamiento SSD 64-bit)         */}
      {/* ============================================================== */}
      <group position={[-0.04, 0.013, 0.04]}>
        {/* Conector M.2 Key-M */}
        <mesh position={[-0.045, 0, 0]}>
          <boxGeometry args={[0.01, 0.007, 0.024]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Poste separador y tornillo de fijación M.2 */}
        <mesh position={[0.045, 0.004, 0]}>
          <cylinderGeometry args={[0.003, 0.003, 0.008, 6]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.9} />
        </mesh>
        <Text
          position={[0, 0.007, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.007}
          color="#64748b"
        >
          M2_1 (PCIe 4.0 x4)
        </Text>
      </group>

      {/* ============================================================== */}
      {/* 6. CONECTORES DE ALIMENTACIÓN (ATX 24P y EPS 8P)               */}
      {/* ============================================================== */}
      {/* Cabecera Principal ATX 24-Pin */}
      <group position={[0.22, 0.015, 0.06]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.02, 0.015, 0.11]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.1} />
        </mesh>
        <Text
          position={[0, 0.01, 0.065]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
          fontSize={0.008}
          color="#e2e8f0"
        >
          ATX_PWR_24PIN
        </Text>
      </group>

      {/* Cabecera Auxiliar CPU EPS 12V (8-Pin) */}
      <group position={[-0.18, 0.015, -0.26]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.04, 0.015, 0.02]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
        </mesh>
        <Text
          position={[0, 0.01, 0.018]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.007}
          color="#f8fafc"
        >
          CPU_PWR 8P
        </Text>
      </group>

      {/* ============================================================== */}
      {/* 7. DISIPADORES DE ALUMINIO VRM Y CHIPSET (PBR Metálicos)       */}
      {/* ============================================================== */}
      {/* Disipador VRM Superior */}
      <mesh castShadow position={[-0.05, 0.025, -0.23]}>
        <boxGeometry args={[0.16, 0.028, 0.035]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Disipador VRM Lateral */}
      <mesh castShadow position={[-0.18, 0.025, -0.06]}>
        <boxGeometry args={[0.035, 0.028, 0.18]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Disipador del Chipset AMD B550 */}
      <mesh castShadow position={[0.13, 0.02, 0.18]}>
        <boxGeometry args={[0.09, 0.018, 0.09]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Pila de Litio CMOS CR2032 */}
      <mesh position={[0.06, 0.014, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.003, 16]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
      </mesh>

      {/* Pines de Jumper CLRTC (Clear CMOS) */}
      <group position={[0.06, 0.016, 0.22]}>
        <mesh>
          <cylinderGeometry args={[0.001, 0.001, 0.008, 6]} position={[-0.003, 0, 0]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.9} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.001, 0.001, 0.008, 6]} position={[0, 0, 0]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.9} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.001, 0.001, 0.008, 6]} position={[0.003, 0, 0]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.9} />
        </mesh>
        <Text
          position={[0, 0.008, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.006}
          color="#38bdf8"
        >
          CLRTC
        </Text>
      </group>

      {/* Cabecera CPU_FAN de 4 pines PWM */}
      <group position={[0.02, 0.016, -0.16]}>
        <mesh>
          <boxGeometry args={[0.012, 0.008, 0.004]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <Text
          position={[0, 0.008, 0.006]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.006}
          color="#ffffff"
        >
          CPU_FAN1
        </Text>
      </group>
    </group>
  );
}
