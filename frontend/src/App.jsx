// frontend/src/App.jsx
import React, { useState, useRef } from 'react';
import { AppHeader } from './components/ui/AppHeader';
import { SidebarDrawer } from './components/ui/SidebarDrawer';
import { HomeView } from './components/ui/HomeView';
import { ModulesView } from './components/ui/ModulesView';
import { InteractiveScene } from './components/3d/InteractiveScene';
import { AssemblyHUD } from './components/ui/AssemblyHUD';

export function App() {
  const [activeTab, setActiveTab] = useState('simulator'); // 'simulator' por defecto | 'home' | 'modules'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [uiVisible, setUiVisible] = useState(true);

  const sceneRef = useRef();

  const handleResetCamera = (type) => {
    if (sceneRef.current) sceneRef.current.resetCamera(type);
  };

  const handleZoomIn = () => {
    if (sceneRef.current) sceneRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (sceneRef.current) sceneRef.current.zoomOut();
  };

  return (
    <div className="eva-app-shell">
      {/* 1. Cabecera Superior Oficial */}
      <AppHeader
        activeTab={activeTab}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        uiVisible={uiVisible}
        onToggleUI={() => setUiVisible(!uiVisible)}
      />

      {/* 2. Menú Lateral Desplegable (Sidebar Drawer) */}
      <SidebarDrawer
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsSidebarOpen(false);
        }}
      />

      {/* 3. Área de Contenido Principal */}
      <main className="eva-main-content-area">
        {/* VISTA 1: INICIO (Dashboard de bienvenida y progreso) */}
        {activeTab === 'home' && (
          <HomeView onStartModule1={() => setActiveTab('simulator')} />
        )}

        {/* VISTA 2: MÓDULOS DE APRENDIZAJE */}
        {activeTab === 'modules' && (
          <ModulesView onSelectModule1={() => setActiveTab('simulator')} />
        )}

        {/* VISTA 3: SIMULADOR 3D DE ENSAMBLAJE (UI idéntica a la maqueta de referencia) */}
        {activeTab === 'simulator' && (
          <div className="eva-simulator-viewport">
            <InteractiveScene ref={sceneRef} />
            <AssemblyHUD
              isVisible={uiVisible}
              onResetCamera={handleResetCamera}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
