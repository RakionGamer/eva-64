// frontend/src/components/ui/Navbar.jsx
import React from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { Cpu, Wrench, BarChart3, UserCheck, RotateCcw, Lock } from 'lucide-react';

export function Navbar({ activeTab, setActiveTab, onResetCurrentModule }) {
  const { currentUser } = useAuthStore();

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

      {/* Selector de Módulos (Módulos 2 y 3 bloqueados por el docente para la práctica) */}
      <nav className="eva-nav-links">
        <button
          className={`nav-tab ${activeTab === 'assembly' ? 'active' : ''}`}
          onClick={() => setActiveTab('assembly')}
        >
          <Cpu size={18} />
          <span>Módulo 1: Ensamble 3D</span>
        </button>

        {/* Módulo 2: Diagnóstico Bloqueado */}
        <button
          className="nav-tab"
          disabled
          title="Módulo 2: Diagnóstico bloqueado durante la práctica de ensamble"
          style={{
            opacity: 0.5,
            cursor: 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem'
          }}
        >
          <Lock size={15} className="text-amber-400" />
          <span>Módulo 2: Diagnóstico</span>
          <span
            style={{
              fontSize: '0.65rem',
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#f59e0b',
              padding: '0.15rem 0.45rem',
              borderRadius: '4px',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              fontWeight: 600
            }}
          >
            Bloqueado
          </span>
        </button>

        {/* Módulo 3: Panel Docente Bloqueado */}
        <button
          className="nav-tab"
          disabled
          title="Módulo 3: Panel Docente bloqueado (Acceso restringido)"
          style={{
            opacity: 0.5,
            cursor: 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem'
          }}
        >
          <Lock size={15} className="text-amber-400" />
          <span>Módulo 3: Panel Docente</span>
          <span
            style={{
              fontSize: '0.65rem',
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#f59e0b',
              padding: '0.15rem 0.45rem',
              borderRadius: '4px',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              fontWeight: 600
            }}
          >
            Bloqueado
          </span>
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
          <UserCheck size={16} className="text-emerald-400" />
          <div className="user-info">
            <div className="user-name">{currentUser.nombres} {currentUser.apellidos}</div>
            <div className="user-role">{currentUser.rol} • {currentUser.identificador_academico}</div>
          </div>
        </div>

        <button
          className="btn-role-switch"
          disabled
          title="Cambio de rol restringido por el docente durante la práctica de ensamble"
          style={{
            opacity: 0.55,
            cursor: 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem'
          }}
        >
          <Lock size={12} className="text-amber-400" />
          <span>Modo Estudiante (Fijado)</span>
        </button>
      </div>
    </header>
  );
}
