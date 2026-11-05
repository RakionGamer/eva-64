// frontend/src/App.jsx
import React, { useState } from 'react';
import { Navbar } from './components/ui/Navbar';
import { InteractiveScene } from './components/3d/InteractiveScene';
import { AssemblyHUD } from './components/ui/AssemblyHUD';
import { DiagnosticsPanel } from './components/ui/DiagnosticsPanel';
import { TeacherDashboard } from './components/ui/TeacherDashboard';
import { useAssemblyStore } from './store/useAssemblyStore';
import { useDiagnosticsStore } from './store/useDiagnosticsStore';

export function App() {
  const [activeTab, setActiveTab] = useState('assembly'); // 'assembly' | 'diagnostics' | 'teacher'

  const resetAssembly = useAssemblyStore((s) => s.resetSession);
  const selectScenario = useDiagnosticsStore((s) => s.selectScenario);

  const handleResetCurrent = () => {
    if (activeTab === 'assembly') {
      resetAssembly();
    } else if (activeTab === 'diagnostics') {
      selectScenario(0);
    }
  };

  return (
    <>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onResetCurrentModule={activeTab !== 'teacher' ? handleResetCurrent : null}
      />

      <main className="eva-main-workspace">
        {/* MÓDULO 1: ENSAMBLAJE GUIADO EN 3D */}
        {activeTab === 'assembly' && (
          <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <InteractiveScene />
            <AssemblyHUD onGoToDiagnostics={() => setActiveTab('diagnostics')} />
          </div>
        )}

        {/* MÓDULO 2: DIAGNÓSTICO DE FALLAS */}
        {activeTab === 'diagnostics' && (
          <DiagnosticsPanel onGoToDashboard={() => setActiveTab('teacher')} />
        )}

        {/* MÓDULO 3: MÉTRICAS Y PANEL DOCENTE */}
        {activeTab === 'teacher' && (
          <TeacherDashboard />
        )}
      </main>
    </>
  );
}

export default App;
