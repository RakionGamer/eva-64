// frontend/src/components/ui/Navbar.jsx
import React from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { Cpu, Wrench, BarChart3, UserCheck, RotateCcw } from 'lucide-react';

export function Navbar({ activeTab, setActiveTab, onResetCurrentModule }) {
  const { currentUser, switchRole } = useAuthStore();

  return (
    <header className="eva-navbar">
      <div className="eva-brand">
        <div className="brand-icon">
          <Cpu size={24} className="text-cyan-400" />
        </div>
        <div>
          <div className="brand-title">EVA 64</div>
          <div className="brand-subtitle">Simulación de Hardware 64-bit & Diagnóstico</div>
        </div>
      </div>

      {/* Selector de Módulos */}
      <nav className="eva-nav-links">
        <button
          className={`nav-tab ${activeTab === 'assembly' ? 'active' : ''}`}
          onClick={() => setActiveTab('assembly')}
        >
          <Cpu size={18} />
          <span>Módulo 1: Ensamble 3D</span>
        </button>

        <button
          className={`nav-tab ${activeTab === 'diagnostics' ? 'active' : ''}`}
          onClick={() => setActiveTab('diagnostics')}
        >
          <Wrench size={18} />
          <span>Módulo 2: Diagnóstico</span>
        </button>

        <button
          className={`nav-tab ${activeTab === 'teacher' ? 'active' : ''}`}
          onClick={() => setActiveTab('teacher')}
        >
          <BarChart3 size={18} />
          <span>Módulo 3: Panel Docente</span>
        </button>
      </nav>

      {/* Control de Usuario y Roles */}
      <div className="eva-user-actions">
        {onResetCurrentModule && (
          <button className="btn-secondary" onClick={onResetCurrentModule} title="Reiniciar Simulación Actual">
            <RotateCcw size={16} />
            <span>Reiniciar</span>
          </button>
        )}

        <div className="user-badge">
          <UserCheck size={16} className={currentUser.rol === 'DOCENTE' ? 'text-amber-400' : 'text-emerald-400'} />
          <div className="user-info">
            <div className="user-name">{currentUser.nombres} {currentUser.apellidos}</div>
            <div className="user-role">{currentUser.rol} • {currentUser.identificador_academico}</div>
          </div>
        </div>

        <button
          className="btn-role-switch"
          onClick={() => switchRole(currentUser.rol === 'DOCENTE' ? 'ESTUDIANTE' : 'DOCENTE')}
        >
          Cambiar a {currentUser.rol === 'DOCENTE' ? 'Estudiante' : 'Docente'}
        </button>
      </div>
    </header>
  );
}
