// frontend/src/components/3d/Workbench.jsx
import React from 'react';

export function Workbench() {
  return (
    <group position={[0, -0.02, 0]}>
      {/* Mesa de laboratorio */}
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <boxGeometry args={[2.4, 0.08, 1.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Alfombrilla antiestática ESD (Manta Azul con textura) */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.8, 0.005, 1.2]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} metalness={0.05} />
      </mesh>

      {/* Retícula serigrafiada sobre la alfombrilla ESD */}
      <gridHelper args={[1.6, 16, '#38bdf8', '#0369a1']} position={[0, 0.006, 0]} />

      {/* Bandeja organizadora de componentes laterales */}
      <mesh position={[-0.7, 0.01, 0]}>
        <boxGeometry args={[0.32, 0.015, 1.0]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.4} />
      </mesh>
    </group>
  );
}
