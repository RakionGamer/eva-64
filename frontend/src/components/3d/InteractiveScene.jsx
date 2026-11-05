// frontend/src/components/3d/InteractiveScene.jsx
import React, { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { Workbench } from './Workbench';
import { Motherboard } from './Motherboard';
import { HardwareParts } from './HardwareParts';
import { Eye, Focus, Compass } from 'lucide-react';
import { useAssemblyStore } from '../../store/useAssemblyStore';

export function InteractiveScene() {
  const controlsRef = useRef();
  const isDragging = useAssemblyStore((s) => s.isDragging);

  const resetCamera = (type) => {
    if (!controlsRef.current) return;
    if (type === 'top') {
      controlsRef.current.object.position.set(0, 1.2, 0.01);
      controlsRef.current.target.set(0, 0.02, 0);
    } else if (type === 'socket') {
      controlsRef.current.object.position.set(-0.08, 0.35, 0.25);
      controlsRef.current.target.set(-0.08, 0.02, -0.06);
    } else {
      // General view
      controlsRef.current.object.position.set(0, 0.75, 0.85);
      controlsRef.current.target.set(0, 0.02, 0);
    }
    controlsRef.current.update();
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* Botones flotantes para alternar cámaras de forma intuitiva */}
      <div
        style={{
          position: 'absolute',
          bottom: '1.25rem',
          left: '1.25rem',
          zIndex: 30,
          display: 'flex',
          gap: '0.5rem',
          background: 'rgba(15, 23, 42, 0.85)',
          padding: '0.45rem 0.65rem',
          borderRadius: '10px',
          border: '1px solid #334155',
          backdropFilter: 'blur(8px)'
        }}
      >
        <button
          className="btn-camera"
          onClick={() => resetCamera('general')}
          title="Vista General de la Mesa"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            background: 'rgba(255, 255, 255, 0.06)',
            color: '#f8fafc',
            border: '1px solid #475569',
            padding: '0.35rem 0.65rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          <Compass size={14} className="text-cyan-400" />
          <span>Vista General</span>
        </button>

        <button
          className="btn-camera"
          onClick={() => resetCamera('socket')}
          title="Enfocar Socket AM4 y CPU"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            background: 'rgba(255, 255, 255, 0.06)',
            color: '#f8fafc',
            border: '1px solid #475569',
            padding: '0.35rem 0.65rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          <Focus size={14} className="text-amber-400" />
          <span>Enfocar Socket AM4</span>
        </button>

        <button
          className="btn-camera"
          onClick={() => resetCamera('top')}
          title="Vista Cenital / Superior"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            background: 'rgba(255, 255, 255, 0.06)',
            color: '#f8fafc',
            border: '1px solid #475569',
            padding: '0.35rem 0.65rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          <Eye size={14} className="text-emerald-400" />
          <span>Vista Superior (Cenital)</span>
        </button>
      </div>

      <Canvas
        shadows
        camera={{ position: [0, 0.75, 0.85], fov: 46 }}
        style={{ width: '100%', height: '100%', background: '#090d16' }}
      >
        <ambientLight intensity={0.75} />
        
        <directionalLight
          position={[1.5, 3.0, 1.5]}
          intensity={1.8}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0001}
        />

        <directionalLight position={[-2.0, 2.0, -1.0]} intensity={0.8} color="#93c5fd" />
        <pointLight position={[0, 1.8, 0]} intensity={0.9} color="#e0f2fe" />

        <Suspense fallback={null}>
          <group position={[0, 0, 0]}>
            <Workbench />
            <Motherboard />
            <HardwareParts />
          </group>

          <ContactShadows
            position={[0, -0.015, 0]}
            opacity={0.65}
            scale={2.2}
            blur={1.5}
            far={0.8}
          />
        </Suspense>

        {/* CONTROLES ORBITALES LIBRES: Paneo habilitado con clic derecho y giro 360° */}
        <OrbitControls
          ref={controlsRef}
          enabled={!isDragging}
          makeDefault
          enableDamping
          dampingFactor={0.06}
          enablePan={true}
          screenSpacePanning={true}
          panSpeed={1.5}
          minDistance={0.15}
          maxDistance={3.0}
          maxPolarAngle={Math.PI / 2.05}
          target={[0, 0.02, 0]}
        />
      </Canvas>
    </div>
  );
}
