// frontend/src/App.jsx
import React, { useState } from 'react';
import { Navbar } from './components/ui/Navbar';
import { InteractiveScene } from './components/3d/InteractiveScene';
import { AssemblyHUD } from './components/ui/AssemblyHUD';
import { useAssemblyStore } from './store/useAssemblyStore';

export function App() {
  const [activeTab, setActiveTab] = useState('assembly'); // 'assembly' (diagnostics y teacher bloqueados por ahora)
  const resetAssembly = useAssemblyStore((s) => s.resetSession);

  const handleTabChange = (tab) => {
    // Protección: Módulos 2 y 3 bloqueados temporalmente
    if (tab === 'diagnostics' || tab === 'teacher') return;
    setActiveTab(tab);
  };

  return (
    <>
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onResetCurrentModule={resetAssembly}
      />

      <main className="eva-main-workspace">
        {/* MÓDULO 1: ENSAMBLAJE GUIADO EN 3D */}
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
          <InteractiveScene />
          <AssemblyHUD />
        </div>
      </main>
    </>
  );
}

export default App;
