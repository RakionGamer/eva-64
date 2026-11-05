// frontend/src/components/ui/SidebarDrawer.jsx
import React from 'react';
import { EvaLogo } from './EvaLogo';
import {
  Home,
  BookOpen,
  Monitor,
  Stethoscope,
  BookCheck,
  FileText,
  TrendingUp,
  Settings,
  HelpCircle,
  User,
  X
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export function SidebarDrawer({
  isOpen,
  onClose,
  activeTab,
  onSelectTab
}) {
  const currentUser = useAuthStore((s) => s.currentUser);

  const menuItems = [
    { id: 'home', label: 'Inicio', icon: Home, enabled: true },
    { id: 'modules', label: 'Módulos', icon: BookOpen, enabled: true },
    { id: 'simulator', label: 'Simulador', icon: Monitor, enabled: true },
    { id: 'diagnostics', label: 'Diagnóstico', icon: Stethoscope, enabled: false }, // Deshabilitado sin tag "bloqueado"
    { id: 'lessons', label: 'Lecciones', icon: BookCheck, enabled: false },
    { id: 'evaluations', label: 'Evaluaciones', icon: FileText, enabled: false },
    { id: 'progress', label: 'Progreso', icon: TrendingUp, enabled: false },
    { id: 'settings', label: 'Ajustes', icon: Settings, enabled: false },
    { id: 'help', label: 'Ayuda', icon: HelpCircle, enabled: false }
  ];

  return (
    <>
      {/* Fondo difuminado al abrir sidebar en móvil o modo flotante */}
      {isOpen && (
        <div
          className="eva-sidebar-backdrop"
          onClick={onClose}
        />
      )}

      <aside className={`eva-sidebar-panel ${isOpen ? 'open' : ''}`}>
        {/* Cabecera del Sidebar */}
        <div className="sidebar-brand-header">
          <div className="sidebar-brand">
            <EvaLogo size={32} />
            <div className="sidebar-brand-text">
              <span className="sidebar-title">EVA 64</span>
              <span className="sidebar-subtitle">Entorno Virtual de Aprendizaje</span>
            </div>
          </div>
          {onClose && (
            <button className="btn-close-sidebar" onClick={onClose} title="Cerrar menú">
              <X size={18} />
            </button>
          )}
        </div>

        {/* Lista de Navegación */}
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
                    if (onClose) onClose();
                  }
                }}
              >
                <Icon size={18} className="nav-item-icon" />
                <span className="nav-item-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Perfil del Estudiante en la parte inferior */}
        <div className="sidebar-user-footer">
          <div className="user-avatar-circle">
            <User size={18} />
          </div>
          <div className="user-meta-block">
            <div className="user-role-label">Estudiante</div>
            <div className="user-level-label">Nivel 3</div>
            <div className="user-xp-label">1250 XP</div>
          </div>
        </div>
      </aside>
    </>
  );
}
