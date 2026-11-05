// frontend/src/components/ui/AppHeader.jsx
import React from 'react';
import { EvaLogo } from './EvaLogo';
import { Bell, HelpCircle, Menu, Eye, EyeOff } from 'lucide-react';
import { useAssemblyStore } from '../../store/useAssemblyStore';

export function AppHeader({
  activeTab,
  onToggleSidebar,
  uiVisible,
  onToggleUI
}) {
  const activeStepIndex = useAssemblyStore((s) => s.activeStepIndex);
  const steps = useAssemblyStore((s) => s.steps);

  return (
    <header className="eva-app-header">
      {/* 1. Lado Izquierdo: Logotipo Oficial EVA 64 */}
      <div className="header-brand-section">
        <EvaLogo size={36} />
        <div className="brand-text-block">
          <h1 className="brand-heading">EVA 64</h1>
          <span className="brand-subheading">Entorno Virtual de Aprendizaje</span>
        </div>
      </div>

      {/* 2. Centro: Identificación del Módulo Actual en el Simulador */}
      {activeTab === 'simulator' && (
        <div className="header-module-badge">
          <div className="module-title">Módulo 1: Ensamblaje Guiado</div>
          <div className="module-step">Paso {Math.min(activeStepIndex + 1, steps.length)} de {steps.length}</div>
        </div>
      )}

      {/* 3. Lado Derecho: Acciones y Menú */}
      <div className="header-actions-section">
        {activeTab === 'simulator' && onToggleUI && (
          <button
            className={`btn-header-action ${!uiVisible ? 'active' : ''}`}
            onClick={onToggleUI}
            title={uiVisible ? "Ocultar toda la interfaz (Modo Vista Libre 3D)" : "Mostrar paneles de la interfaz"}
          >
            {uiVisible ? <EyeOff size={18} /> : <Eye size={18} className="text-cyan-400" />}
          </button>
        )}

        <button className="btn-header-action" title="Notificaciones">
          <Bell size={18} />
        </button>

        <button className="btn-header-action" title="Ayuda y Tutorial">
          <HelpCircle size={18} />
        </button>

        <button
          className="btn-header-action"
          onClick={onToggleSidebar}
          title="Menú de Navegación Principal"
        >
          <Menu size={20} />
        </button>
      </div>
    </header>
  );
}
