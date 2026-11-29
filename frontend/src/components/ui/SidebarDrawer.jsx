// frontend/src/components/ui/SidebarDrawer.jsx
import React from 'react';
import { EvaLogo } from './EvaLogo';
import {
  Home,
  Monitor,
  Stethoscope,
  BookCheck,
  FileText,
  TrendingUp,
  Settings,
  HelpCircle,
  User,
  X,
  LogOut
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export function SidebarDrawer({
  isOpen = true,
  onClose,
  activeTab,
  onSelectTab,
  isDocked = false
}) {
  const { currentUser, logout } = useAuthStore();

  // "Módulos" removido conforme a la instrucción del usuario
  const menuItems = [
    { id: 'home', label: 'Inicio', icon: Home, enabled: true },
    { id: 'simulator', label: 'Simulador 3D', icon: Monitor, enabled: true },
    { id: 'diagnostics', label: 'Diagnóstico', icon: Stethoscope, enabled: true },
    { id: 'teacher', label: currentUser?.rol === 'DOCENTE' ? 'Panel Docente' : 'Métricas', icon: TrendingUp, enabled: true },
    { id: 'lessons', label: 'Lecciones', icon: BookCheck, enabled: false },
    { id: 'evaluations', label: 'Evaluaciones', icon: FileText, enabled: false },
    { id: 'settings', label: 'Ajustes', icon: Settings, enabled: false },
    { id: 'help', label: 'Ayuda', icon: HelpCircle, enabled: false }
  ];

  const sidebarContent = (
    <aside className={`eva-sidebar-panel ${isDocked ? 'docked' : isOpen ? 'open' : ''}`}>
      {/* Cabecera del Sidebar */}
      <div className="sidebar-brand-header">
        <div className="sidebar-brand">
          <EvaLogo size={32} />
          <div className="sidebar-brand-text">
            <span className="sidebar-title">EVA 64</span>
            <span className="sidebar-subtitle">Entorno Virtual de Aprendizaje</span>
          </div>
        </div>
        {!isDocked && onClose && (
          <button className="btn-close-sidebar" onClick={onClose} title="Cerrar menú">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Lista de Navegación Oficial */}
      <nav className="sidebar-nav-list">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isEnabled = item.enabled;

          return (
            <button
              key={item.id}
              className={`sidebar-nav-item ${isActive ? 'active' : ''} ${!isEnabled ? 'disabled' : ''}`}
              disabled={!isEnabled}
              onClick={() => {
                if (isEnabled) {
                  onSelectTab(item.id);
                  if (!isDocked && onClose) onClose();
                }
              }}
            >
              <Icon size={18} className="nav-item-icon" />
              <span className="nav-item-label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Perfil del Estudiante Autenticado */}
      <div className="sidebar-user-footer">
        <div className="user-avatar-circle">
          <User size={18} />
        </div>
        <div className="user-meta-block">
          <div className="user-role-label">
            {currentUser?.nombres || 'Estudiante'} {currentUser?.apellidos || ''}
          </div>
          <div className="user-level-label">
            {currentUser?.rol === 'DOCENTE' ? 'Docente' : 'Nivel 3'}
          </div>
          <div className="user-xp-label">
            {currentUser?.identificador_academico || '1250 XP'}
          </div>
        </div>

        {/* Botón discreto de cerrar sesión */}
        <button
          className="btn-sidebar-logout"
          onClick={logout}
          title="Cerrar sesión"
        >
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  );

  if (isDocked) {
    return sidebarContent;
  }

  return (
    <>
      {isOpen && (
        <div
          className="eva-sidebar-backdrop"
          onClick={onClose}
        />
      )}
      {sidebarContent}
    </>
  );
}
