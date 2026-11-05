// frontend/src/components/3d/InteractiveScene.jsx
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Float } from '@react-three/drei';
import { Workbench } from './Workbench';
import { Motherboard } from './Motherboard';
import { HardwareParts } from './HardwareParts';

export function InteractiveScene() {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        shadows
        camera={{ position: [0, 0.65, 0.75], fov: 42 }}
        style={{ width: '100%', height: '100%', background: '#090d16' }}
      >
        {/* Iluminación de Estudio de Precisión para Hardware Metálico */}
        <ambientLight intensity={0.7} />
        
        {/* Luz Clave Principal con Sombra Proyectada */}
        <directionalLight
          position={[1.5, 3.0, 1.5]}
          intensity={1.8}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={10}
          shadow-camera-left={-1.5}
          shadow-camera-right={1.5}
          shadow-camera-top={1.5}
          shadow-camera-bottom={-1.5}
          shadow-bias={-0.0001}
        />

        {/* Luz de Relleno Suave */}
        <directionalLight position={[-2.0, 2.0, -1.0]} intensity={0.8} color="#93c5fd" />
        
        {/* Luz Cenital Fría */}
        <pointLight position={[0, 1.8, 0]} intensity={0.9} color="#e0f2fe" />

        <Suspense fallback={null}>
          <group position={[0, 0, 0]}>
            <Workbench />
            <Motherboard />
            <HardwareParts />
          </group>

          {/* Sombra de contacto suave sobre la mesa */}
          <ContactShadows
            position={[0, -0.015, 0]}
            opacity={0.65}
            scale={2.0}
            blur={1.5}
            far={0.8}
          />
        </Suspense>

        {/* Controles Orbitales de Cámara 360° */}
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={0.25}
          maxDistance={1.8}
          maxPolarAngle={Math.PI / 2.05} // Impide atravesar la mesa por debajo
          target={[0, 0.05, 0]}
        />
      </Canvas>
    </div>
  );
}
