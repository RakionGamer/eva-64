// frontend/src/components/3d/Motherboard.jsx
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useAssemblyStore } from '../../store/useAssemblyStore';
import { getPcbTexture, getSocketAm4Texture } from '../../utils/pcbTextures';
import { Text, Float, Billboard } from '@react-three/drei';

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
  const isLeverStep = currentStep?.code === 'CPU_SOCKET_OPEN' || currentStep?.code === 'CPU_SOCKET_LOCK';

  // Texturas de alta resolución para PCB y Socket
  const pcbTexture = useMemo(() => getPcbTexture(), []);
  const socketTexture = useMemo(() => getSocketAm4Texture(), []);

  return (
    // LA PLACA BASE ESTÁ CENTRADA JUSTO EN MEDIO DE LA MESA DE TRABAJO
    <group position={[0, 0, 0]}>
      {/* ============================================================== */}
      {/* 1. PCB PRINCIPAL CON PISTAS DE COBRE, CIRCUITOS Y BUSES        */}
      {/* ============================================================== */}
      <mesh receiveShadow castShadow position={[0, 0.008, 0]}>
        <boxGeometry args={[0.58, 0.008, 0.68]} />
        <meshStandardMaterial attach="material-0" color="#0a0f1d" roughness={0.3} metalness={0.2} />
        <meshStandardMaterial attach="material-1" color="#0a0f1d" roughness={0.3} metalness={0.2} />
        {/* Cara superior con serigrafía y líneas informáticas */}
        <meshStandardMaterial
          attach="material-2"
          map={pcbTexture}
          roughness={0.35}
          metalness={0.2}
        />
        <meshStandardMaterial attach="material-3" color="#0a0f1d" roughness={0.3} />
        <meshStandardMaterial attach="material-4" color="#0a0f1d" roughness={0.3} />
        <meshStandardMaterial attach="material-5" color="#0a0f1d" roughness={0.3} />
      </mesh>

      {/* ============================================================== */}
      {/* 2. ZÓCALO AMD SOCKET AM4 CON 1331 CONTACTOS                    */}
      {/* ============================================================== */}
      <group position={[-0.08, 0.013, -0.06]}>
        {/* Cuerpo del zócalo con textura auténtica de orificios PGA */}
        <mesh receiveShadow castShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.115, 0.009, 0.115]} />
          <meshStandardMaterial attach="material-0" color="#cbd5e1" roughness={0.3} />
          <meshStandardMaterial attach="material-1" color="#cbd5e1" roughness={0.3} />
          <meshStandardMaterial attach="material-2" map={socketTexture} roughness={0.4} metalness={0.1} />
          <meshStandardMaterial attach="material-3" color="#cbd5e1" roughness={0.3} />
          <meshStandardMaterial attach="material-4" color="#cbd5e1" roughness={0.3} />
          <meshStandardMaterial attach="material-5" color="#cbd5e1" roughness={0.3} />
        </mesh>

        {/* Pestaña exterior de retención plástica en el lateral derecho */}
        <mesh position={[0.063, 0.003, -0.04]}>
          <boxGeometry args={[0.008, 0.006, 0.014]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>

        {/* ============================================================== */}
        {/* PALANCA METÁLICA ZIF LATERAL (DISEÑO REALISTA AM4)             */}
        {/* ============================================================== */}
        <group
          position={[0.062, 0.004, 0.048]} // Bisagra en la esquina inferior-derecha
          rotation={[socketLeverOpen ? Math.PI / 2 : 0, 0, socketLeverOpen ? 0.08 : 0]} // Se levanta a 90° hacia ARRIBA (+Y)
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
          {/* Eje pasante de la bisagra */}
          <mesh position={[-0.006, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.0028, 0.0028, 0.02, 16]} />
            <meshStandardMaterial color="#ffffff" metalness={0.98} roughness={0.1} />
          </mesh>

          {/* Brazo metálico cilíndrico de acero inoxidable cromado */}
          <mesh position={[0, 0.002, -0.052]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.003, 0.003, 0.108, 16]} />
            <meshStandardMaterial color="#ffffff" metalness={0.99} roughness={0.05} />
          </mesh>

          {/* Curvatura / Asa ergonómica en el extremo */}
          <mesh position={[0.007, 0.002, -0.108]} rotation={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.003, 0.003, 0.022, 16]} />
            <meshStandardMaterial color="#ffffff" metalness={0.99} roughness={0.05} />
          </mesh>

          {/* Pomo esférico cromado de accionamiento */}
          <mesh position={[0.016, 0.002, -0.118]}>
            <sphereGeometry args={[0.007, 20, 20]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.99} roughness={0.02} />
          </mesh>

          {/* Hitbox amplia para clic fácil */}
          <mesh position={[0.005, 0.01, -0.05]} visible={false}>
            <boxGeometry args={[0.06, 0.06, 0.16]} />
          </mesh>
        </group>

        {/* Etiqueta 3D cuando la palanca está levantada a 90 grados */}
        {socketLeverOpen && (
          <Billboard position={[0.075, 0.14, 0.048]}>
            <group>
              <mesh>
                <planeGeometry args={[0.26, 0.042]} />
                <meshBasicMaterial color="#10b981" transparent opacity={0.92} />
              </mesh>
              <Text fontSize={0.014} color="#ffffff" fontWeight="bold" anchorX="center" anchorY="middle">
                ✓ PALANCA ZIF A 90° (ABIERTA)
              </Text>
            </group>
          </Billboard>
        )}

        {/* ============================================================== */}
        {/* LLAMADO DE ATENCIÓN VISUAL GIGANTE E INTUITIVO (3D BILLBOARD) */}
        {/* ============================================================== */}
        {isLeverStep && (
          <Billboard position={[0.08, 0.08, 0.0]}>
            <Float speed={4} rotationIntensity={0} floatIntensity={0.8}>
              <group
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSocketLever();
                }}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                onPointerOut={() => { document.body.style.cursor = 'auto'; }}
              >
                {/* Botón flotante brillante con fondo de alto contraste */}
                <mesh position={[0, 0, 0]}>
                  <planeGeometry args={[0.38, 0.08]} />
                  <meshBasicMaterial
                    color={socketLeverOpen ? '#10b981' : '#f59e0b'}
                    transparent
                    opacity={0.95}
                  />
                </mesh>

                {/* Borde exterior blanco luminoso */}
                <mesh position={[0, 0, -0.001]}>
                  <planeGeometry args={[0.39, 0.09]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>

                {/* Texto grande, claro e intuitivo */}
                <Text
                  position={[0, 0, 0.005]}
                  fontSize={0.02}
                  color="#0f172a"
                  fontWeight="bold"
                  anchorX="center"
                  anchorY="middle"
                >
                  {socketLeverOpen
                    ? '🔒 ¡CLIC PARA BLOQUEAR PALANCA!'
                    : '👉 ¡CLIC PARA ABRIR LA PALANCA!'}
                </Text>

                {/* Flecha apuntando directo a la palanca */}
                <mesh position={[-0.17, -0.05, 0]} rotation={[0, 0, Math.PI / 4]}>
                  <coneGeometry args={[0.018, 0.035, 16]} />
                  <meshBasicMaterial color={socketLeverOpen ? '#10b981' : '#f59e0b'} />
                </mesh>
              </group>
            </Float>
          </Billboard>
        )}
      </group>

      {/* ============================================================== */}
      {/* 3. CONDENSADORES SÓLIDOS Y BOBINAS DE CHOQUE VRM               */}
      {/* ============================================================== */}
      {/* Banco de condensadores sólidos de aluminio */}
      <group position={[-0.17, 0.012, -0.06]}>
        {[-0.07, -0.04, -0.01, 0.02, 0.05, 0.08].map((z, idx) => (
          <group key={idx} position={[0, 0, z]}>
            <mesh position={[0, 0.008, 0]} castShadow>
              <cylinderGeometry args={[0.004, 0.004, 0.014, 16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.0151, 0]}>
              <cylinderGeometry args={[0.0038, 0.0038, 0.0005, 16]} />
              <meshStandardMaterial color="#d97706" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Bobinas de choque de ferrita R47 */}
      <group position={[-0.14, 0.012, -0.06]}>
        {[-0.06, -0.03, 0, 0.03, 0.06].map((z, idx) => (
          <mesh key={idx} position={[0, 0.006, z]} castShadow>
            <boxGeometry args={[0.01, 0.011, 0.01]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* ============================================================== */}
      {/* 4. RANURAS DDR4 DUAL CHANNEL (A1, A2, B1, B2)                  */}
      {/* ============================================================== */}
      <group position={[0.10, 0.013, -0.06]}>
        {[
          { label: 'DIMM_A1', offset: -0.033, color: '#1e293b' },
          { label: 'DIMM_A2', offset: -0.011, color: '#0284c7', interactive: true, slotKey: 'A2', isOpen: ramA2LatchOpen },
          { label: 'DIMM_B1', offset: 0.011, color: '#1e293b' },
          { label: 'DIMM_B2', offset: 0.033, color: '#0284c7', interactive: true, slotKey: 'B2', isOpen: ramB2LatchOpen }
        ].map((slot, idx) => (
          <group key={idx} position={[slot.offset, 0, 0]}>
            <mesh receiveShadow castShadow>
              <boxGeometry args={[0.012, 0.012, 0.22]} />
              <meshStandardMaterial color={slot.color} roughness={0.3} metalness={0.1} />
            </mesh>

            <mesh position={[0, 0.0065, 0]}>
              <boxGeometry args={[0.003, 0.001, 0.20]} />
              <meshStandardMaterial color="#000000" />
            </mesh>
            <mesh position={[0, 0.007, 0.018]}>
              <boxGeometry args={[0.0035, 0.002, 0.006]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>

            {slot.interactive && (
              <>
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
              </>
            )}
          </group>
        ))}
      </group>

      {/* ============================================================== */}
      {/* 5. RANURA PCIe 4.0 x16 CON BLINDAJE METÁLICO (STEEL ARMOR)     */}
      {/* ============================================================== */}
      <group position={[-0.06, 0.013, 0.12]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.22, 0.013, 0.014]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.007, 0]}>
          <boxGeometry args={[0.20, 0.001, 0.004]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
        <mesh position={[0.105, 0.007, 0]}>
          <boxGeometry args={[0.014, 0.014, 0.018]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 6. PUERTO M.2 NVMe PCIe GEN 4                                 */}
      {/* ============================================================== */}
      <group position={[-0.08, 0.013, 0.04]}>
        <mesh position={[-0.045, 0, 0]}>
          <boxGeometry args={[0.01, 0.007, 0.024]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.045, 0.004, 0]}>
          <cylinderGeometry args={[0.003, 0.003, 0.008, 6]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.9} />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 7. CONECTOR ATX 24P Y CONECTOR EPS 8P                          */}
      {/* ============================================================== */}
      {/* Conector ATX 24P */}
      <group position={[0.22, 0.015, 0.06]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.02, 0.015, 0.11]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.1} />
        </mesh>
      </group>

      {/* Conector EPS 8P CPU */}
      <group position={[-0.20, 0.015, -0.26]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.04, 0.015, 0.02]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 8. PANEL TRASERO DE PUERTOS I/O (CHAPA TRASERA)                */}
      {/* ============================================================== */}
      <group position={[-0.28, 0.035, -0.10]}>
        <mesh castShadow>
          <boxGeometry args={[0.04, 0.045, 0.28]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 9. DISIPADORES DE ALUMINIO VRM Y CHIPSET B550                  */}
      {/* ============================================================== */}
      <group position={[-0.08, 0.028, -0.23]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 0.03, 0.035]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      <group position={[0.12, 0.022, 0.18]}>
        <mesh castShadow>
          <boxGeometry args={[0.09, 0.02, 0.09]} />
          <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.0105, 0]}>
          <boxGeometry args={[0.08, 0.001, 0.02]} />
          <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Pila de Litio CMOS CR2032 */}
      <group position={[0.04, 0.014, 0.12]}>
        <mesh>
          <cylinderGeometry args={[0.012, 0.012, 0.004, 24]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0.002, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.003, 24]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.98} roughness={0.05} />
        </mesh>
      </group>
    </group>
  );
}
