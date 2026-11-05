// frontend/src/components/ui/LoginView.jsx
// Pantalla de inicio de sesión idéntica a la maqueta oficial (media_1793855118088_079f2c12.jpg)
import React, { useState } from 'react';
import { EvaLogo } from './EvaLogo';
import { useAuthStore } from '../../store/useAuthStore';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  UserPlus,
  GraduationCap,
  AlertCircle
} from 'lucide-react';

export function LoginView() {
  const [identifier, setIdentifier] = useState('estudiante@eva64.edu');
  const [password, setPassword] = useState('eva64pass');
  const [showPassword, setShowPassword] = useState(false);

  const { login, guestLogin, isLoading, authError } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier) return;
    await login(identifier, password);
  };

  const handleSelectQuickAccount = (accEmail, accPass) => {
    setIdentifier(accEmail);
    setPassword(accPass);
  };

  return (
    <div className="login-screen-wrapper">
      <div className="login-card-container">
        {/* ============================================================== */}
        {/* PANEL IZQUIERDO: LOGOTIPO Y DESCRIPCIÓN ACADÉMICA              */}
        {/* ============================================================== */}
        <div className="login-left-brand-panel">
          <div className="brand-center-group">
            <EvaLogo size={76} />
            <h1 className="brand-hero-title">EVA 64</h1>
            <span className="brand-hero-subtitle">Entorno Virtual de Aprendizaje</span>
            <div className="brand-cyan-divider" />
            <p className="brand-hero-desc">
              Simula, arma y diagnostica arquitecturas de 64 bits. Aprende de forma segura, práctica e interactiva.
            </p>
          </div>

          {/* Rejilla de perspectiva decorativa en la base */}
          <div className="tech-grid-floor" />
        </div>

        {/* ============================================================== */}
        {/* PANEL DERECHO: FORMULARIO DE ACCESO Y CREDENCIALES REALES      */}
        {/* ============================================================== */}
        <div className="login-right-form-panel">
          <div className="form-header-block">
            <h2 className="form-heading">Iniciar Sesión</h2>
            <p className="form-subheading">Accede a tu cuenta para continuar</p>
          </div>

          {authError && (
            <div className="login-error-chip">
              <AlertCircle size={16} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            {/* Campo 1: Usuario o Correo */}
            <div className="input-field-group">
              <label className="input-label">Usuario o Correo</label>
              <div className="input-control-box">
                <User size={18} className="input-leading-icon" />
                <input
                  type="text"
                  className="login-input"
                  placeholder="Ingresa tu usuario o correo"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Campo 2: Contraseña */}
            <div className="input-field-group">
              <label className="input-label">Contraseña</label>
              <div className="input-control-box">
                <Lock size={18} className="input-leading-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="login-input"
                  placeholder="Ingresa tu contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Botón Principal: Iniciar Sesión */}
            <button
              type="submit"
              className="btn-login-submit"
              disabled={isLoading}
            >
              <span>{isLoading ? 'Autenticando...' : 'Iniciar Sesión'}</span>
              <ArrowRight size={18} />
            </button>
          </form>

          {/* Separador "o" */}
          <div className="divider-or-row">
            <div className="divider-line" />
            <span className="divider-text">o</span>
            <div className="divider-line" />
          </div>

          {/* Enlace Olvidaste tu contraseña */}
          <button className="link-forgot-pass">
            ¿Olvidaste tu contraseña?
          </button>

          {/* Botón Registrarse */}
          <button className="btn-secondary-outline">
            <UserPlus size={16} />
            <span>Registrarse</span>
          </button>

          {/* Botón Ingresar como Invitado (Modo Práctica) */}
          <button
            type="button"
            className="btn-guest-practice"
            onClick={guestLogin}
          >
            <GraduationCap size={20} className="text-cyan-400" />
            <span>Ingresar como Invitado (Modo Práctica)</span>
          </button>

          {/* Cuentas Reales Semilla de Base de Datos para Demostración */}
          <div className="real-accounts-tray">
            <span className="tray-label">Cuentas reales registradas en MySQL:</span>
            <div className="chips-row">
              <button
                type="button"
                className="chip-account"
                onClick={() => handleSelectQuickAccount('estudiante@eva64.edu', 'eva64pass')}
              >
                Juan Pérez (Estudiante)
              </button>
              <button
                type="button"
                className="chip-account"
                onClick={() => handleSelectQuickAccount('EST-2026-101', 'eva64pass')}
              >
                ID: EST-2026-101
              </button>
              <button
                type="button"
                className="chip-account"
                onClick={() => handleSelectQuickAccount('docente@eva64.edu', 'eva64pass')}
              >
                Carlos Méndez (Docente)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
