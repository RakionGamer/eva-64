// frontend/src/components/3d/InteractiveScene.jsx
import React, { Suspense, useRef, useImperativeHandle, forwardRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { Workbench } from './Workbench';
import { Motherboard } from './Motherboard';
import { HardwareParts } from './HardwareParts';
import { useAssemblyStore } from '../../store/useAssemblyStore';

export const InteractiveScene = forwardRef(function InteractiveScene(props, ref) {
  const controlsRef = useRef();
  const isDragging = useAssemblyStore((s) => s.isDragging);

  const resetCamera = (type) => {
    if (!controlsRef.current) return;
    if (type === 'top') {
      controlsRef.current.object.position.set(0, 1.25, 0.01);
      controlsRef.current.target.set(0, 0.02, 0);
    } else if (type === 'socket') {
      controlsRef.current.object.position.set(-0.08, 0.35, 0.25);
      controlsRef.current.target.set(-0.08, 0.02, -0.06);
    } else {
      // Vista general
      controlsRef.current.object.position.set(0, 0.75, 0.85);
      controlsRef.current.target.set(0, 0.02, 0);
    }
    controlsRef.current.update();
  };

  const zoomIn = () => {
    if (!controlsRef.current) return;
    const cam = controlsRef.current.object;
    const target = controlsRef.current.target;
    cam.position.lerp(target, 0.2);
    controlsRef.current.update();
  };

  const zoomOut = () => {
    if (!controlsRef.current) return;
    const cam = controlsRef.current.object;
    const target = controlsRef.current.target;
    cam.position.addScaledVector(cam.position.clone().sub(target).normalize(), 0.15);
    controlsRef.current.update();
  };

  useImperativeHandle(ref, () => ({
    resetCamera,
    zoomIn,
    zoomOut
  }));

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        shadows
        camera={{ position: [0, 0.75, 0.85], fov: 46 }}
        style={{ width: '100%', height: '100%', background: '#070c16' }}
      >
        <ambientLight intensity={0.85} />
        
        <directionalLight
          position={[1.5, 3.2, 1.5]}
          intensity={1.85}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0001}
        />

        <directionalLight position={[-2.0, 2.0, -1.0]} intensity={0.85} color="#93c5fd" />
        <pointLight position={[0, 1.8, 0]} intensity={0.95} color="#e0f2fe" />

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

        {/* CONTROLES ORBITALES LIBRES: Giro 360° y Paneo con clic derecho */}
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
});
