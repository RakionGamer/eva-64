// frontend/src/components/3d/Motherboard.jsx
import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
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
  const isLeverStep =
    currentStep?.code === 'CPU_SOCKET_OPEN' ||
    currentStep?.code === 'CPU_SOCKET_LOCK';
  const isRamStep =
    currentStep?.code?.includes('RAM') ||
    currentStep?.code?.includes('DIMM');

  // Texturas de alta resolución para PCB y Socket
  const pcbTexture = useMemo(() => getPcbTexture(), []);
  const socketTexture = useMemo(() => getSocketAm4Texture(), []);

  // Estados visuales de hover para respuesta interactiva realista
  const [leverHovered, setLeverHovered] = useState(false);
  const [hoveredLatch, setHoveredLatch] = useState(null);
  const [pcieLatchOpen, setPcieLatchOpen] = useState(false);

  // Referencias para animaciones físicas fluidas (60/120 FPS con amortiguación)
  const leverGroupRef = useRef();
  const socketTopPlateRef = useRef();
  const camShaftRef = useRef();
  const latchRefs = useRef({
    A1_top: null,
    A1_bot: null,
    A2_top: null,
    A2_bot: null,
    B1_top: null,
    B1_bot: null,
    B2_top: null,
    B2_bot: null
  });
  const pcieLatchRef = useRef();
  const chipsetLedRef = useRef();

  // Posiciones de los 9 tornillos/standoffs estándar ATX en la placa
  const mountingHoles = useMemo(
    () => [
      [-0.265, -0.315],
      [0.0, -0.315],
      [0.265, -0.315],
      [-0.265, -0.02],
      [0.0, -0.02],
      [0.265, -0.02],
      [-0.265, 0.315],
      [0.0, 0.315],
      [0.265, 0.315]
    ],
    []
  );

  // ============================================================================
  // MOTOR DE FÍSICA Y CINEMÁTICA EN TIEMPO REAL (useFrame)
  // ============================================================================
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);

    // 1. CINEMÁTICA REAL DE LA PALANCA ZIF AM4 + PLACA DESLIZANTE DEL ZÓCALO
    if (leverGroupRef.current && socketTopPlateRef.current) {
      // Ángulo objetivo: 96 grados cuando está abierta, 0 grados cerrada
      const targetAngleX = socketLeverOpen ? Math.PI * 0.53 : 0;
      const currentX = leverGroupRef.current.rotation.x;

      // Interpolación suave con amortiguación física (spring damping)
      const nextX = THREE.MathUtils.damp(currentX, targetAngleX, 9.5, dt);
      leverGroupRef.current.rotation.x = nextX;

      // Progreso normalizado (0.0 = cerrado, 1.0 = abierto a 96°)
      const progress = THREE.MathUtils.clamp(nextX / (Math.PI * 0.53), 0, 1);

      // En un socket AM4 real, la palanca se separa lateralmente (eje Z) entre el 0% y 25%
      // del recorrido para librar el gancho plástico de retención antes de subir.
      const unhookCurve = Math.sin(Math.min(progress * 3.2, 1) * Math.PI) * 0.14;
      const openTilt = progress * 0.05;
      leverGroupRef.current.rotation.z = THREE.MathUtils.damp(
        leverGroupRef.current.rotation.z,
        unhookCurve + openTilt,
        14,
        dt
      );

      // Deslizamiento horizontal real de la cubierta superior ZIF (1.8 mm en eje Z)
      const targetSlideZ = socketLeverOpen ? -0.0018 : 0.0;
      socketTopPlateRef.current.position.z = THREE.MathUtils.damp(
        socketTopPlateRef.current.position.z,
        targetSlideZ,
        10,
        dt
      );

      // Rotación del eje excéntrico interior
      if (camShaftRef.current) {
        camShaftRef.current.rotation.x = nextX;
      }
    }

    // 2. CINEMÁTICA FLUIDA DE LOS PESTILLOS (LATCHES) DDR4
    const ramStates = {
      A1: false,
      A2: ramA2LatchOpen,
      B1: false,
      B2: ramB2LatchOpen
    };

    ['A1', 'A2', 'B1', 'B2'].forEach((key) => {
      const isOpen = ramStates[key];
      const targetTopRot = isOpen ? -0.52 : 0;
      const targetBotRot = isOpen ? 0.52 : 0;

      const topRef = latchRefs.current[`${key}_top`];
      const botRef = latchRefs.current[`${key}_bot`];

      if (topRef) {
        topRef.rotation.x = THREE.MathUtils.damp(
          topRef.rotation.x,
          targetTopRot,
          12,
          dt
        );
      }
      if (botRef) {
        botRef.rotation.x = THREE.MathUtils.damp(
          botRef.rotation.x,
          targetBotRot,
          12,
          dt
        );
      }
    });

    // 3. SEGURO DE RETENCIÓN PCIe x16 (COLA DE PESCADO)
    if (pcieLatchRef.current) {
      const targetPcieRot = pcieLatchOpen ? 0.48 : 0;
      pcieLatchRef.current.rotation.z = THREE.MathUtils.damp(
        pcieLatchRef.current.rotation.z,
        targetPcieRot,
        12,
        dt
      );
    }

    // 4. PULSO SUTIL DE ILUMINACIÓN RGB EN EL DISIPADOR DEL CHIPSET B550
    if (chipsetLedRef.current) {
      const pulse = 0.55 + Math.sin(state.clock.elapsedTime * 2.5) * 0.25;
      chipsetLedRef.current.emissiveIntensity = pulse;
    }
  });

  // Configuraciones de las 4 ranuras DDR4
  const dimmSlots = [
    { label: 'DIMM_A1', offset: -0.033, color: '#1e293b', interactive: false, slotKey: 'A1', isOpen: false },
    { label: 'DIMM_A2', offset: -0.011, color: '#0369a1', interactive: true, slotKey: 'A2', isOpen: ramA2LatchOpen },
    { label: 'DIMM_B1', offset: 0.011, color: '#1e293b', interactive: false, slotKey: 'B1', isOpen: false },
    { label: 'DIMM_B2', offset: 0.033, color: '#0369a1', interactive: true, slotKey: 'B2', isOpen: ramB2LatchOpen }
  ];

  return (
    // LA PLACA BASE ESTÁ CENTRADA JUSTO EN MEDIO DE LA MESA DE TRABAJO
    <group position={[0, 0, 0]}>
      {/* ============================================================== */}
      {/* 1. PCB MULTICAPA REALISTA CON CLEARCOAT, PLANO DE COBRE Y ATX  */}
      {/* ============================================================== */}
      <group position={[0, 0.008, 0]}>
        {/* Sustrato principal FR-4 con máscara antisoldante satinada */}
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.58, 0.008, 0.68]} />
          <meshStandardMaterial attach="material-0" color="#070b14" roughness={0.35} metalness={0.25} />
          <meshStandardMaterial attach="material-1" color="#070b14" roughness={0.35} metalness={0.25} />
          <meshPhysicalMaterial
            attach="material-2"
            map={pcbTexture}
            roughness={0.28}
            metalness={0.18}
            clearcoat={0.65}
            clearcoatRoughness={0.22}
          />
          <meshStandardMaterial attach="material-3" color="#050811" roughness={0.4} metalness={0.2} />
          <meshStandardMaterial attach="material-4" color="#070b14" roughness={0.35} metalness={0.25} />
          <meshStandardMaterial attach="material-5" color="#070b14" roughness={0.35} metalness={0.25} />
        </mesh>

        {/* Lámina interna de cobre laminado visible en el canto perimetral del PCB */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.5806, 0.0012, 0.6806]} />
          <meshStandardMaterial color="#b45309" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Línea divisoria luminosa de aislamiento de audio (Audio Guard Trace) */}
        <mesh position={[-0.225, 0.0042, 0.21]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.0025, 0.25]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#d97706"
            emissiveIntensity={0.75}
            roughness={0.2}
          />
        </mesh>

        {/* 9 Orificios de Montaje ATX con Anillo de Tierra Bañado en Oro y Pads */}
        {mountingHoles.map(([hx, hz], idx) => (
          <group key={idx} position={[hx, 0.0042, hz]}>
            {/* Anillo metálico de puesta a tierra */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.0042, 0.0085, 24]} />
              <meshStandardMaterial color="#eab308" metalness={0.92} roughness={0.18} />
            </mesh>
            {/* Perforación central oscura */}
            <mesh position={[0, 0.0001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.0042, 20]} />
              <meshBasicMaterial color="#020617" />
            </mesh>
            {/* Micro-pads circulares de soldadura ESD alrededor del anillo */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((p) => {
              const angle = (p * Math.PI) / 4;
              return (
                <mesh
                  key={p}
                  position={[Math.cos(angle) * 0.0064, 0.0002, Math.sin(angle) * 0.0064]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <circleGeometry args={[0.0009, 10]} />
                  <meshStandardMaterial color="#fef08a" metalness={0.95} roughness={0.1} />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>

      {/* ============================================================== */}
      {/* 2. ZÓCALO AMD SOCKET AM4 CON TAPA ZIF DESLIZANTE Y BRACKETS    */}
      {/* ============================================================== */}
      <group position={[-0.08, 0.013, -0.06]}>
        {/* Base fija inferior del zócalo soldada al PCB (BGA Footprint) */}
        <mesh receiveShadow castShadow position={[0, -0.0022, 0]}>
          <boxGeometry args={[0.116, 0.0045, 0.116]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.15} />
        </mesh>

        {/* Tapa superior móvil ZIF con los 1331 contactos (Se desliza al accionar la palanca) */}
        <group ref={socketTopPlateRef} position={[0, 0.0012, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[0.114, 0.0055, 0.114]} />
            <meshStandardMaterial attach="material-0" color="#cbd5e1" roughness={0.32} />
            <meshStandardMaterial attach="material-1" color="#cbd5e1" roughness={0.32} />
            <meshStandardMaterial
              attach="material-2"
              map={socketTexture}
              roughness={0.35}
              metalness={0.12}
            />
            <meshStandardMaterial attach="material-3" color="#cbd5e1" roughness={0.32} />
            <meshStandardMaterial attach="material-4" color="#cbd5e1" roughness={0.32} />
            <meshStandardMaterial attach="material-5" color="#cbd5e1" roughness={0.32} />
          </mesh>

          {/* Cabezal elevado del zócalo donde dice "SOCKET AM4" */}
          <mesh position={[0, 0.0032, -0.051]} castShadow>
            <boxGeometry args={[0.114, 0.0022, 0.012]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.28} />
          </mesh>

          {/* Triángulo dorado grabado de alineación Pin 1 (Esquina inferior-izquierda) */}
          <mesh
            position={[-0.049, 0.003, 0.049]}
            rotation={[-Math.PI / 2, 0, Math.PI / 4]}
          >
            <coneGeometry args={[0.0045, 0.001, 3]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#f59e0b"
              emissiveIntensity={0.35}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* Canal lateral metálico del mecanismo de leva */}
        <mesh position={[0.059, 0.0, 0]}>
          <boxGeometry args={[0.005, 0.008, 0.112]} />
          <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.6} />
        </mesh>

        {/* Eje excéntrico interior que empuja la placa del zócalo */}
        <mesh
          ref={camShaftRef}
          position={[0.03, 0.001, 0.048]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.0022, 0.0022, 0.06, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.15} />
        </mesh>

        {/* Pestaña exterior plástica de retención con forma de gancho real */}
        <group position={[0.063, 0.003, -0.042]}>
          <mesh castShadow>
            <boxGeometry args={[0.007, 0.005, 0.014]} />
            <meshStandardMaterial color="#475569" roughness={0.3} />
          </mesh>
          {/* Labio superior del gancho que atrapa la barra metálica */}
          <mesh position={[0.0015, 0.0028, 0]}>
            <boxGeometry args={[0.004, 0.002, 0.014]} />
            <meshStandardMaterial color="#334155" roughness={0.3} />
          </mesh>
        </group>

        {/* ============================================================== */}
        {/* PALANCA METÁLICA ZIF LATERAL CON ANIMACIÓN FÍSICA FLUIDA       */}
        {/* ============================================================== */}
        <group
          ref={leverGroupRef}
          position={[0.062, 0.002, 0.048]} // Bisagra en esquina inferior-derecha
          onClick={(e) => {
            e.stopPropagation();
            toggleSocketLever();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setLeverHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setLeverHovered(false);
            document.body.style.cursor = 'auto';
          }}
        >
          {/* Eje pasante cromado de la bisagra */}
          <mesh position={[-0.006, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.0026, 0.0026, 0.018, 20]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.98} roughness={0.08} />
          </mesh>

          {/* Brazo metálico principal de acero inoxidable cromado */}
          <mesh position={[0, 0.0015, -0.052]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.0024, 0.0024, 0.106, 20]} />
            <meshStandardMaterial
              color={leverHovered ? '#fef08a' : '#f8fafc'}
              emissive={leverHovered ? '#f59e0b' : '#000000'}
              emissiveIntensity={leverHovered ? 0.35 : 0}
              metalness={0.98}
              roughness={0.06}
            />
          </mesh>

          {/* Codo / Curvatura ergonómica de liberación */}
          <mesh position={[0.006, 0.0015, -0.106]} rotation={[0, 0.58, 0]} castShadow>
            <cylinderGeometry args={[0.0024, 0.0024, 0.02, 16]} />
            <meshStandardMaterial
              color={leverHovered ? '#fef08a' : '#f8fafc'}
              metalness={0.98}
              roughness={0.06}
            />
          </mesh>

          {/* Extremo doblado de agarre para el dedo */}
          <mesh position={[0.015, 0.0015, -0.114]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.0026, 0.0026, 0.012, 16]} />
            <meshStandardMaterial
              color={leverHovered ? '#fef08a' : '#e2e8f0'}
              metalness={0.98}
              roughness={0.08}
            />
          </mesh>

          {/* Pomo terminal redondeado */}
          <mesh position={[0.021, 0.0015, -0.114]}>
            <sphereGeometry args={[0.0038, 16, 16]} />
            <meshStandardMaterial
              color={leverHovered ? '#f59e0b' : '#cbd5e1'}
              metalness={0.95}
              roughness={0.05}
            />
          </mesh>

          {/* Hitbox invisible ampliada para clic cómodo en cualquier ángulo */}
          <mesh position={[0.006, 0.01, -0.055]} visible={false}>
            <boxGeometry args={[0.065, 0.065, 0.165]} />
          </mesh>
        </group>

        {/* Brackets originales negros de retención del disipador AM4 (Norte y Sur) */}
        {[-0.074, 0.074].map((zPos, bIdx) => (
          <group key={bIdx} position={[0, 0.002, zPos]}>
            {/* Cuerpo plástico curvado del bracket */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.095, 0.011, 0.014]} />
              <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.15} />
            </mesh>
            {/* Uña central de enganche para el clip del disipador */}
            <mesh position={[0, 0.004, bIdx === 0 ? -0.008 : 0.008]} castShadow>
              <boxGeometry args={[0.016, 0.007, 0.006]} />
              <meshStandardMaterial color="#1e293b" roughness={0.3} />
            </mesh>
            {/* Tornillos Phillips metálicos de sujeción al Backplate */}
            {[-0.038, 0.038].map((xScrew, sIdx) => (
              <mesh key={sIdx} position={[xScrew, 0.0065, 0]}>
                <cylinderGeometry args={[0.0042, 0.0042, 0.002, 16]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Etiqueta 3D cuando la palanca está levantada */}
        {socketLeverOpen && (
          <Billboard position={[0.075, 0.145, 0.048]}>
            <group>
              <mesh>
                <planeGeometry args={[0.27, 0.044]} />
                <meshBasicMaterial color="#10b981" transparent opacity={0.94} />
              </mesh>
              <Text
                fontSize={0.014}
                color="#ffffff"
                fontWeight="bold"
                anchorX="center"
                anchorY="middle"
              >
                ✓ PALANCA ZIF A 90° (ZÓCALO DESBLOQUEADO)
              </Text>
            </group>
          </Billboard>
        )}

        {/* ============================================================== */}
        {/* LLAMADO DE ATENCIÓN VISUAL GIGANTE E INTUITIVO (3D BILLBOARD) */}
        {/* ============================================================== */}
        {isLeverStep && (
          <Billboard position={[0.08, 0.085, 0.0]}>
            <Float speed={4} rotationIntensity={0} floatIntensity={0.8}>
              <group
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSocketLever();
                }}
                onPointerOver={() => {
                  setLeverHovered(true);
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  setLeverHovered(false);
                  document.body.style.cursor = 'auto';
                }}
              >
                <mesh position={[0, 0, 0]}>
                  <planeGeometry args={[0.38, 0.08]} />
                  <meshBasicMaterial
                    color={socketLeverOpen ? '#10b981' : '#f59e0b'}
                    transparent
                    opacity={0.95}
                  />
                </mesh>

                <mesh position={[0, 0, -0.001]}>
                  <planeGeometry args={[0.39, 0.09]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>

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
      {/* 3. ETAPA DE POTENCIA VRM (12+2 FASES: CONDENSADORES, R47, MOS) */}
      {/* ============================================================== */}
      {/* Banco vertical de condensadores sólidos de aluminio electrolítico */}
      <group position={[-0.17, 0.012, -0.06]}>
        {[-0.075, -0.05, -0.025, 0.0, 0.025, 0.05, 0.075].map((z, idx) => (
          <group key={idx} position={[0, 0, z]}>
            {/* Base plástica cuadrada SMD del condensador */}
            <mesh position={[0, 0.001, 0]}>
              <boxGeometry args={[0.0085, 0.002, 0.0085]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
            {/* Cuerpo cilíndrico de aluminio pulido */}
            <mesh position={[0, 0.008, 0]} castShadow>
              <cylinderGeometry args={[0.004, 0.004, 0.013, 20]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
            </mesh>
            {/* Media luna superior identificadora de polaridad (Negativo) */}
            <mesh position={[0, 0.0146, 0]}>
              <cylinderGeometry args={[0.0038, 0.0038, 0.0005, 20]} />
              <meshStandardMaterial color="#0284c7" metalness={0.6} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Bobinas de choque de ferrita R47 + MOSFETs DrMOS de potencia */}
      <group position={[-0.152, 0.012, -0.06]}>
        {[-0.075, -0.05, -0.025, 0.0, 0.025, 0.05, 0.075].map((z, idx) => (
          <group key={idx} position={[0, 0, z]}>
            {/* Inductor / Choke de aleación de ferrita */}
            <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.011, 0.011, 0.011]} />
              <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.28} />
            </mesh>
            {/* Chip MOSFET DrMOS integrado junto a cada bobina */}
            <mesh position={[-0.013, 0.0015, 0]} castShadow>
              <boxGeometry args={[0.006, 0.0025, 0.007]} />
              <meshStandardMaterial color="#090d16" roughness={0.25} metalness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Banco horizontal superior VRM (Fases SoC / CPU North) */}
      <group position={[-0.08, 0.012, -0.185]}>
        {[-0.06, -0.03, 0.0, 0.03, 0.06].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, 0.006, 0]} castShadow>
              <boxGeometry args={[0.011, 0.011, 0.011]} />
              <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.008, 0.014]} castShadow>
              <cylinderGeometry args={[0.0038, 0.0038, 0.013, 18]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ============================================================== */}
      {/* 4. RANURAS DDR4 DUAL CHANNEL (A1, A2, B1, B2) ANIMADAS         */}
      {/* ============================================================== */}
      <group position={[0.10, 0.013, -0.06]}>
        {dimmSlots.map((slot, idx) => {
          const isSlotHovered = hoveredLatch === slot.slotKey;
          return (
            <group key={idx} position={[slot.offset, 0, 0]}>
              {/* Cuerpo principal del zócalo DIMM */}
              <mesh receiveShadow castShadow>
                <boxGeometry args={[0.012, 0.012, 0.22]} />
                <meshStandardMaterial
                  color={slot.color}
                  roughness={0.28}
                  metalness={0.15}
                />
              </mesh>

              {/* Canal central oscuro de inserción del módulo RAM */}
              <mesh position={[0, 0.0062, 0]}>
                <boxGeometry args={[0.0032, 0.0015, 0.204]} />
                <meshStandardMaterial color="#020617" roughness={0.8} />
              </mesh>

              {/* Muesca física de polarización DDR4 (Key Notch) */}
              <mesh position={[0, 0.0068, 0.018]}>
                <boxGeometry args={[0.004, 0.0022, 0.0055]} />
                <meshStandardMaterial color={slot.color} roughness={0.3} />
              </mesh>

              {/* Peines de contactos dorados internos a ambos lados del canal */}
              {[-0.002, 0.002].map((px, pSide) => (
                <mesh key={pSide} position={[px, 0.0063, 0]}>
                  <boxGeometry args={[0.0006, 0.001, 0.198]} />
                  <meshStandardMaterial
                    color="#eab308"
                    metalness={0.95}
                    roughness={0.12}
                  />
                </mesh>
              ))}

              {/* Torres guía laterales en ambos extremos del slot */}
              {[-0.106, 0.106].map((zEnd, eIdx) => (
                <mesh key={eIdx} position={[0, 0.004, zEnd]} castShadow>
                  <boxGeometry args={[0.013, 0.008, 0.008]} />
                  <meshStandardMaterial color={slot.color} roughness={0.3} />
                </mesh>
              ))}

              {/* Pestillos de retención (Latches) con rotación amortiguada */}
              {/* Pestillo Superior (Norte) */}
              <group
                ref={(el) => (latchRefs.current[`${slot.slotKey}_top`] = el)}
                position={[0, 0.006, -0.107]}
                onClick={(e) => {
                  if (!slot.interactive) return;
                  e.stopPropagation();
                  toggleRamLatch(slot.slotKey);
                }}
                onPointerOver={(e) => {
                  if (!slot.interactive) return;
                  e.stopPropagation();
                  setHoveredLatch(slot.slotKey);
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  if (!slot.interactive) return;
                  setHoveredLatch(null);
                  document.body.style.cursor = 'auto';
                }}
              >
                <mesh position={[0, 0.005, -0.002]} castShadow>
                  <boxGeometry args={[0.011, 0.013, 0.009]} />
                  <meshStandardMaterial
                    color={
                      slot.isOpen
                        ? '#22c55e'
                        : isSlotHovered
                        ? '#38bdf8'
                        : slot.interactive
                        ? '#f8fafc'
                        : '#475569'
                    }
                    emissive={
                      slot.isOpen
                        ? '#16a34a'
                        : isSlotHovered || (isRamStep && slot.interactive)
                        ? '#0284c7'
                        : '#000000'
                    }
                    emissiveIntensity={slot.isOpen || isSlotHovered ? 0.45 : isRamStep && slot.interactive ? 0.25 : 0}
                    roughness={0.25}
                  />
                </mesh>
                {/* Aleta ergonómica superior para presionar con el pulgar */}
                <mesh position={[0, 0.012, -0.004]} castShadow>
                  <boxGeometry args={[0.012, 0.003, 0.012]} />
                  <meshStandardMaterial
                    color={slot.isOpen ? '#4ade80' : slot.interactive ? '#ffffff' : '#64748b'}
                    roughness={0.2}
                  />
                </mesh>
              </group>

              {/* Pestillo Inferior (Sur) */}
              <group
                ref={(el) => (latchRefs.current[`${slot.slotKey}_bot`] = el)}
                position={[0, 0.006, 0.107]}
                onClick={(e) => {
                  if (!slot.interactive) return;
                  e.stopPropagation();
                  toggleRamLatch(slot.slotKey);
                }}
                onPointerOver={(e) => {
                  if (!slot.interactive) return;
                  e.stopPropagation();
                  setHoveredLatch(slot.slotKey);
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  if (!slot.interactive) return;
                  setHoveredLatch(null);
                  document.body.style.cursor = 'auto';
                }}
              >
                <mesh position={[0, 0.005, 0.002]} castShadow>
                  <boxGeometry args={[0.011, 0.013, 0.009]} />
                  <meshStandardMaterial
                    color={
                      slot.isOpen
                        ? '#22c55e'
                        : isSlotHovered
                        ? '#38bdf8'
                        : slot.interactive
                        ? '#f8fafc'
                        : '#475569'
                    }
                    emissive={
                      slot.isOpen
                        ? '#16a34a'
                        : isSlotHovered || (isRamStep && slot.interactive)
                        ? '#0284c7'
                        : '#000000'
                    }
                    emissiveIntensity={slot.isOpen || isSlotHovered ? 0.45 : isRamStep && slot.interactive ? 0.25 : 0}
                    roughness={0.25}
                  />
                </mesh>
                <mesh position={[0, 0.012, 0.004]} castShadow>
                  <boxGeometry args={[0.012, 0.003, 0.012]} />
                  <meshStandardMaterial
                    color={slot.isOpen ? '#4ade80' : slot.interactive ? '#ffffff' : '#64748b'}
                    roughness={0.2}
                  />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>

      {/* ============================================================== */}
      {/* 5. RANURAS PCIe (4.0 x16 STEEL ARMOR + x1 + x16 SECUNDARIA)    */}
      {/* ============================================================== */}
      {/* Ranura Principal PCIe 4.0 x16 con Blindaje de Acero Inoxidable */}
      <group position={[-0.06, 0.013, 0.12]}>
        {/* Blindaje exterior metálico Steel Armor */}
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.222, 0.013, 0.015]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.12} />
        </mesh>

        {/* Cuerpo interior aislante de poliamida */}
        <mesh position={[0, 0.0005, 0]}>
          <boxGeometry args={[0.218, 0.0125, 0.012]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>

        {/* Canal de contactos PCIe x16 */}
        <mesh position={[0, 0.007, 0]}>
          <boxGeometry args={[0.205, 0.0012, 0.004]} />
          <meshStandardMaterial color="#020617" />
        </mesh>

        {/* Tabique divisor de llave de 12V (Key Divider a la izquierda) */}
        <mesh position={[-0.072, 0.007, 0]}>
          <boxGeometry args={[0.004, 0.0015, 0.008]} />
          <meshStandardMaterial color="#334155" />
        </mesh>

        {/* Pines dorados internos de transmisión PCIe */}
        {[-0.0022, 0.0022].map((pz, pIdx) => (
          <mesh key={pIdx} position={[0.015, 0.0068, pz]}>
            <boxGeometry args={[0.165, 0.0008, 0.0006]} />
            <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.12} />
          </mesh>
        ))}

        {/* Pestañas de anclaje soldadas al PCB (Grounding Tabs) */}
        {[-0.09, -0.045, 0, 0.045, 0.09].map((tx, tIdx) => (
          <mesh key={tIdx} position={[tx, -0.005, 0]}>
            <boxGeometry args={[0.008, 0.002, 0.019]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
          </mesh>
        ))}

        {/* Seguro móvil trasero tipo "Fishtail" (Interactivo) */}
        <group
          ref={pcieLatchRef}
          position={[0.112, 0.004, 0]}
          onClick={(e) => {
            e.stopPropagation();
            setPcieLatchOpen(!pcieLatchOpen);
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh position={[0.006, 0.003, 0]} castShadow>
            <boxGeometry args={[0.018, 0.012, 0.018]} />
            <meshStandardMaterial
              color={pcieLatchOpen ? '#22c55e' : '#0284c7'}
              roughness={0.25}
            />
          </mesh>
        </group>
      </group>

      {/* Ranura PCIe 3.0 x1 Corta */}
      <group position={[-0.135, 0.013, 0.185]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.068, 0.011, 0.012]} />
          <meshStandardMaterial color="#1e293b" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.0058, 0]}>
          <boxGeometry args={[0.058, 0.001, 0.0035]} />
          <meshStandardMaterial color="#020617" />
        </mesh>
      </group>

      {/* Segunda Ranura PCIe x16 (Modo x4 Chipset) en la zona inferior */}
      <group position={[-0.06, 0.013, 0.255]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.22, 0.012, 0.013]} />
          <meshStandardMaterial color="#1e293b" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.0062, 0]}>
          <boxGeometry args={[0.205, 0.001, 0.0038]} />
          <meshStandardMaterial color="#020617" />
        </mesh>
        <mesh position={[0.112, 0.005, 0]}>
          <boxGeometry args={[0.014, 0.011, 0.016]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 6. PUERTO M.2 NVMe PCIe GEN 4 CON CONTACTOS Y STANDOFF         */}
      {/* ============================================================== */}
      <group position={[-0.08, 0.013, 0.04]}>
        {/* Zócalo M.2 Key-M con peine de contactos dorados */}
        <group position={[-0.045, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.011, 0.0075, 0.025]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          <mesh position={[0.0056, 0.001, 0]}>
            <boxGeometry args={[0.001, 0.002, 0.021]} />
            <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.15} />
          </mesh>
          {/* Muesca Key-M */}
          <mesh position={[0.004, 0.002, 0.006]}>
            <boxGeometry args={[0.004, 0.003, 0.002]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>

        {/* Poste hexagonal metálico (Standoff 2280) con rosca interior */}
        <group position={[0.045, 0, 0]}>
          <mesh position={[0, 0.0005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.002, 0.0055, 20]} />
            <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.004, 0]} castShadow>
            <cylinderGeometry args={[0.0034, 0.0034, 0.0075, 6]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.12} />
          </mesh>
          <mesh position={[0, 0.0079, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.0016, 14]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
        </group>
      </group>

      {/* ============================================================== */}
      {/* 7. CONECTOR ATX 24-PIN, EPS 8-PIN Y PUERTOS SATA III           */}
      {/* ============================================================== */}
      {/* Conector Principal de Energía ATX 24-Pin con Matriz Real 2x12 */}
      <group position={[0.22, 0.015, 0.06]}>
        {/* Carcasa perimetral del conector */}
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.022, 0.016, 0.114]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.15} />
        </mesh>
        {/* Pestaña lateral de enganche del clip ATX */}
        <mesh position={[0.012, 0.002, 0]} castShadow>
          <boxGeometry args={[0.003, 0.01, 0.018]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} />
        </mesh>
        {/* Matriz de 24 celdas con pines de latón bañados en oro */}
        {[-0.0045, 0.0045].map((rowX, rIdx) =>
          Array.from({ length: 12 }).map((_, cIdx) => {
            const cellZ = -0.0495 + cIdx * 0.009;
            return (
              <group key={`${rIdx}-${cIdx}`} position={[rowX, 0.0081, cellZ]}>
                {/* Hueco oscuro de la celda */}
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.0068, 0.0072]} />
                  <meshBasicMaterial color="#020617" />
                </mesh>
                {/* Pin terminal metálico interior */}
                <mesh position={[0, -0.002, 0]}>
                  <cylinderGeometry args={[0.0011, 0.0011, 0.008, 8]} />
                  <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.1} />
                </mesh>
              </group>
            );
          })
        )}
      </group>

      {/* Conector EPS 8-Pin 12V CPU con Matriz Real 2x4 */}
      <group position={[-0.20, 0.015, -0.26]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.042, 0.016, 0.022]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.002, -0.012]} castShadow>
          <boxGeometry args={[0.014, 0.01, 0.003]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {[-0.0135, -0.0045, 0.0045, 0.0135].map((colX, cIdx) =>
          [-0.0045, 0.0045].map((rowZ, rIdx) => (
            <group key={`${cIdx}-${rIdx}`} position={[colX, 0.0081, rowZ]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.007, 0.007]} />
                <meshBasicMaterial color="#020617" />
              </mesh>
              <mesh position={[0, -0.002, 0]}>
                <cylinderGeometry args={[0.0011, 0.0011, 0.008, 8]} />
                <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.1} />
              </mesh>
            </group>
          ))
        )}
      </group>

      {/* 4 Puertos SATA III 6Gb/s en Ángulo de 90° (Borde Inferior Derecho) */}
      <group position={[0.255, 0.019, 0.20]}>
        {[-0.028, 0.028].map((zOffset, sIdx) => (
          <group key={sIdx} position={[0, 0, zOffset]}>
            {/* Bloque doble SATA apilado */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.045, 0.018, 0.042]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.15} />
            </mesh>
            {/* Lengüetas internas en L de los 2 puertos apilados */}
            {[-0.004, 0.004].map((yPort, pIdx) => (
              <mesh key={pIdx} position={[0.0226, yPort, 0]}>
                <boxGeometry args={[0.001, 0.002, 0.028]} />
                <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.15} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ============================================================== */}
      {/* 8. PANEL TRASERO DE PUERTOS I/O (TORRES DETALLADAS)            */}
      {/* ============================================================== */}
      <group position={[-0.275, 0.012, -0.10]}>
        {/* Cubierta protectora I/O Shield Armor superior */}
        <mesh position={[0.025, 0.024, 0.01]} castShadow receiveShadow>
          <boxGeometry args={[0.075, 0.044, 0.285]} />
          <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.25} />
        </mesh>
        {/* Franja decorativa metálica cepillada sobre el I/O Cover */}
        <mesh position={[0.045, 0.0465, 0.01]}>
          <boxGeometry args={[0.025, 0.001, 0.26]} />
          <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.4} />
        </mesh>

        {/* Torre 1: PS/2 Combo + 2x USB 2.0 + Botón BIOS Flashback */}
        <group position={[-0.005, 0.018, -0.105]}>
          <mesh castShadow>
            <boxGeometry args={[0.036, 0.034, 0.038]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
          </mesh>
          {/* Conector circular PS/2 */}
          <mesh position={[-0.0185, 0.007, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.0065, 0.0065, 0.002, 16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>

        {/* Torre 2: Salidas de Video Digital HDMI 2.1 + DisplayPort 1.4 */}
        <group position={[-0.005, 0.016, -0.055]}>
          <mesh castShadow>
            <boxGeometry args={[0.034, 0.03, 0.036]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
          </mesh>
          {[-0.006, 0.006].map((yVid, vIdx) => (
            <mesh key={vIdx} position={[-0.0175, yVid, 0]}>
              <boxGeometry args={[0.001, 0.006, 0.018]} />
              <meshStandardMaterial color="#020617" />
            </mesh>
          ))}
        </group>

        {/* Torre 3: 4x USB 3.2 Gen1 (Azul) & Gen2 10Gbps (Rojo/Turquesa) */}
        <group position={[-0.005, 0.02, -0.005]}>
          <mesh castShadow>
            <boxGeometry args={[0.036, 0.038, 0.042]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
          </mesh>
          {[-0.01, 0.01].map((zUsb, uCol) =>
            [-0.008, 0.008].map((yUsb, uRow) => (
              <mesh key={`${uCol}-${uRow}`} position={[-0.0185, yUsb, zUsb]}>
                <boxGeometry args={[0.001, 0.0055, 0.014]} />
                <meshStandardMaterial color={uCol === 0 ? '#0284c7' : '#e11d48'} />
              </mesh>
            ))
          )}
        </group>

        {/* Torre 4: LAN RJ45 2.5G Ethernet + 2x USB 3.2 */}
        <group position={[-0.005, 0.022, 0.052]}>
          <mesh castShadow>
            <boxGeometry args={[0.038, 0.042, 0.038]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
          </mesh>
          {/* Boca RJ45 superior */}
          <mesh position={[-0.0195, 0.009, 0]}>
            <boxGeometry args={[0.001, 0.014, 0.018]} />
            <meshStandardMaterial color="#020617" />
          </mesh>
          {/* LEDs de actividad Ethernet (Verde y Ámbar) */}
          <mesh position={[-0.0196, 0.016, -0.006]}>
            <boxGeometry args={[0.001, 0.002, 0.003]} />
            <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.9} />
          </mesh>
          <mesh position={[-0.0196, 0.016, 0.006]}>
            <boxGeometry args={[0.001, 0.002, 0.003]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.9} />
          </mesh>
        </group>

        {/* Torre 5: Consola de 5 Jacks de Audio HD 7.1 Bañados en Oro */}
        <group position={[-0.005, 0.018, 0.11]}>
          <mesh castShadow>
            <boxGeometry args={[0.034, 0.034, 0.044]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
          {[
            { y: 0.008, z: -0.012, color: '#38bdf8' }, // Line In
            { y: 0.008, z: 0.0, color: '#22c55e' },    // Line Out (Front)
            { y: 0.008, z: 0.012, color: '#f43f5e' },  // Mic In
            { y: -0.006, z: -0.007, color: '#f59e0b' },// Center/Sub
            { y: -0.006, z: 0.007, color: '#0f172a' }  // Rear Surround
          ].map((jack, jIdx) => (
            <group key={jIdx} position={[-0.018, jack.y, jack.z]} rotation={[0, 0, Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[0.0042, 0.0042, 0.003, 16]} />
                <meshStandardMaterial color={jack.color} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.0016, 0]}>
                <cylinderGeometry args={[0.0028, 0.0028, 0.001, 16]} />
                <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.1} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ============================================================== */}
      {/* 9. DISIPADORES CNC VRM CON ALETAS Y CHIPSET B550 ILUMINADO     */}
      {/* ============================================================== */}
      {/* Disipador VRM Superior con Aletas de Aluminio Anodizado */}
      <group position={[-0.08, 0.025, -0.23]}>
        {/* Base sólida de contacto térmico */}
        <mesh position={[0, -0.007, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.165, 0.01, 0.036]} />
          <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Aletas de refrigeración mecanizadas por CNC */}
        {[-0.014, -0.007, 0.0, 0.007, 0.014].map((zFin, fIdx) => (
          <mesh key={fIdx} position={[0, 0.004, zFin]} castShadow>
            <boxGeometry args={[0.165, 0.014, 0.0035]} />
            <meshStandardMaterial color="#334155" metalness={0.88} roughness={0.18} />
          </mesh>
        ))}
        {/* Placa superior decorativa con acento azul cian */}
        <mesh position={[0, 0.0115, 0]}>
          <boxGeometry args={[0.12, 0.0015, 0.016]} />
          <meshStandardMaterial color="#0284c7" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* Disipador VRM Lateral Izquierdo (Conectado por Heatpipe de Cobre) */}
      <group position={[-0.215, 0.027, -0.06]}>
        <mesh position={[0, -0.006, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.038, 0.014, 0.17]} />
          <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
        </mesh>
        {[-0.014, -0.007, 0.0, 0.007, 0.014].map((xFin, fIdx) => (
          <mesh key={fIdx} position={[xFin, 0.005, 0]} castShadow>
            <boxGeometry args={[0.0035, 0.014, 0.17]} />
            <meshStandardMaterial color="#334155" metalness={0.88} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Heatpipe de cobre niquelado que une ambos disipadores VRM */}
      <mesh position={[-0.19, 0.023, -0.19]} rotation={[0, Math.PI / 4, Math.PI / 2]}>
        <cylinderGeometry args={[0.0032, 0.0032, 0.09, 16]} />
        <meshStandardMaterial color="#d97706" metalness={0.92} roughness={0.15} />
      </mesh>

      {/* Disipador del Chipset AMD B550 con Geometría Angular y LED Reactivo */}
      <group position={[0.12, 0.021, 0.18]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.095, 0.016, 0.095]} />
          <meshStandardMaterial color="#0f172a" metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Placa superior cepillada en diagonal */}
        <mesh position={[0, 0.0085, 0]} castShadow>
          <boxGeometry args={[0.088, 0.002, 0.088]} />
          <meshStandardMaterial color="#1e293b" metalness={0.92} roughness={0.15} />
        </mesh>
        {/* Difusor acrílico LED RGB con pulso dinámico */}
        <mesh position={[0, 0.0098, 0]}>
          <boxGeometry args={[0.082, 0.0012, 0.018]} />
          <meshStandardMaterial
            ref={chipsetLedRef}
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.65}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 10. PILA CMOS CR2032, SUBSISTEMA DE AUDIO Y HEADERS PWM        */}
      {/* ============================================================== */}
      {/* Zócalo y Pila de Litio CMOS CR2032 */}
      <group position={[0.04, 0.014, 0.12]}>
        {/* Portapilas circular de plástico negro con borde de retención */}
        <mesh castShadow>
          <cylinderGeometry args={[0.0135, 0.0135, 0.0045, 28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </mesh>
        {/* Celda metálica CR2032 de acero inoxidable brillante */}
        <mesh position={[0, 0.0022, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.0028, 28]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.98} roughness={0.06} />
        </mesh>
        {/* Clip metálico lateral de presión positiva (+) */}
        <mesh position={[0.011, 0.0038, 0]}>
          <boxGeometry args={[0.005, 0.0015, 0.006]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
        </mesh>
      </group>

      {/* Subsistema de Audio Aislado (Chip Realtek ALC1220 + Condensadores Nichicon Gold) */}
      <group position={[-0.25, 0.013, 0.22]}>
        {/* Cápsula EMI Shield del procesador de audio */}
        <mesh position={[0, 0.0025, 0]} castShadow>
          <boxGeometry args={[0.022, 0.0045, 0.022]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* 4 Condensadores electrolíticos dorados de grado audiófilo */}
        {[-0.028, -0.018, 0.018, 0.028].map((zAudio, aIdx) => (
          <mesh key={aIdx} position={[0, 0.005, zAudio]} castShadow>
            <cylinderGeometry args={[0.0032, 0.0032, 0.009, 16]} />
            <meshStandardMaterial color="#eab308" metalness={0.92} roughness={0.15} />
          </mesh>
        ))}
      </group>

      {/* Cabezales de Ventilador 4-Pin PWM (CPU_FAN, PUMP_FAN y SYS_FAN) */}
      {[
        { pos: [0.02, 0.013, -0.22], label: 'CPU_FAN' },
        { pos: [0.065, 0.013, -0.22], label: 'OPT_FAN' },
        { pos: [-0.21, 0.013, 0.08], label: 'SYS_FAN1' }
      ].map((header, hIdx) => (
        <group key={hIdx} position={header.pos}>
          {/* Base plástica con guía polarizada */}
          <mesh>
            <boxGeometry args={[0.018, 0.003, 0.008]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.002, 0.004, -0.003]}>
            <boxGeometry args={[0.012, 0.006, 0.0015]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* 4 Pines metálicos dorados */}
          {[-0.006, -0.002, 0.002, 0.006].map((px, pIdx) => (
            <mesh key={pIdx} position={[px, 0.0045, 0]}>
              <cylinderGeometry args={[0.0006, 0.0006, 0.007, 8]} />
              <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.1} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}