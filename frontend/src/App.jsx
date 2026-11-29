// frontend/src/App.jsx
import React, { useState, useRef } from 'react';
import { useAuthStore } from './store/useAuthStore';
import { LoginView } from './components/ui/LoginView';
import { AppHeader } from './components/ui/AppHeader';
import { SidebarDrawer } from './components/ui/SidebarDrawer';
import { HomeView } from './components/ui/HomeView';
import { DiagnosticsPanel } from './components/ui/DiagnosticsPanel';
import { TeacherDashboard } from './components/ui/TeacherDashboard';
import { InteractiveScene } from './components/3d/InteractiveScene';
import { AssemblyHUD } from './components/ui/AssemblyHUD';

export function App() {
  const { isAuthenticated } = useAuthStore();

  // El inicio por defecto es 'home' con el sidebar desplegado
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'simulator'
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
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

  // Si no ha iniciado sesión, mostrar la pantalla de Login con datos reales
  if (!isAuthenticated) {
    return <LoginView />;
  }

  return (
    <div className="eva-app-shell">
      {/* 1. MODO DASHBOARD (INICIO, DIAGNÓSTICO Y PANEL DOCENTE): SIDEBAR DOCKADO */}
      {activeTab !== 'simulator' ? (
        <div className="eva-dashboard-layout">
          {/* Sidebar fijo en el lateral izquierdo */}
          <SidebarDrawer
            isDocked={true}
            activeTab={activeTab}
            onSelectTab={(tab) => setActiveTab(tab)}
          />

          {/* Área principal con cabecera y vista activa */}
          <div className="eva-dashboard-main">
            <AppHeader
              activeTab={activeTab}
              onToggleSidebar={() => setIsDrawerOpen(!isDrawerOpen)}
              uiVisible={uiVisible}
            />

            <main className="eva-main-content-area">
              {activeTab === 'home' && (
                <HomeView
                  onStartModule1={() => setActiveTab('simulator')}
                  onStartModule2={() => setActiveTab('diagnostics')}
                />
              )}
              {activeTab === 'diagnostics' && (
                <DiagnosticsPanel onGoToDashboard={() => setActiveTab('teacher')} />
              )}
              {activeTab === 'teacher' && <TeacherDashboard />}
            </main>
          </div>
        </div>
      ) : (
        /* 2. MODO SIMULADOR 3D: PANTALLA COMPLETA INTERACTIVA (MAQUETA 4) */
        <div className="eva-simulator-layout">
          <AppHeader
            activeTab={activeTab}
            onToggleSidebar={() => setIsDrawerOpen(true)}
            uiVisible={uiVisible}
            onToggleUI={() => setUiVisible(!uiVisible)}
          />

          {/* Menú lateral desplegable cuando se está dentro del simulador 3D */}
          <SidebarDrawer
            isDocked={false}
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            activeTab={activeTab}
            onSelectTab={(tab) => {
              setActiveTab(tab);
              setIsDrawerOpen(false);
            }}
          />

          <main className="eva-simulator-viewport">
            <InteractiveScene ref={sceneRef} />
            <AssemblyHUD
              isVisible={uiVisible}
              onResetCamera={handleResetCamera}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
            />
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
