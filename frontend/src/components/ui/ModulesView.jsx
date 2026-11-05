// frontend/src/components/ui/ModulesView.jsx
import React from 'react';
import { ChevronRight } from 'lucide-react';

export function ModulesView({ onSelectModule1 }) {
  return (
    <div className="eva-modules-container">
      <div className="modules-header-banner">
        <h2 className="modules-main-title">Módulos de Aprendizaje</h2>
        <p className="modules-main-subtitle">Selecciona un módulo para comenzar.</p>
      </div>

      <div className="modules-stack-list">
        {/* Card Módulo 1: Ensamblaje Guiado */}
        <div className="module-feature-card module-blue" onClick={onSelectModule1}>
          <div className="feature-number-col">
            <span className="big-number-accent blue-text">01</span>
          </div>

          <div className="feature-info-col">
            <span className="feature-tag">Módulo 1:</span>
            <h3 className="feature-title">Ensamblaje Guiado</h3>
            <p className="feature-desc">
              Sigue los paso y ensambla cada componente correctamente.
            </p>
            <span className="feature-difficulty blue-diff">Dificultad: Básico</span>
          </div>

          <div className="feature-action-col">
            <div className="btn-circle-action blue-btn">
              <ChevronRight size={22} />
            </div>
          </div>
        </div>

        {/* Card Módulo 2: Diagnóstico de Fallas (Deshabilitado sin etiqueta) */}
        <div className="module-feature-card module-green disabled">
          <div className="feature-number-col">
            <span className="big-number-accent green-text">02</span>
          </div>

          <div className="feature-info-col">
            <span className="feature-tag green-tag">Módulo 2:</span>
            <h3 className="feature-title">Diagnóstico de Fallas</h3>
            <p className="feature-desc">
              Pon a prueba tus conocimientos en escenarios reales.
            </p>
            <span className="feature-difficulty green-diff">Dificultad: Intermedio</span>
          </div>

          <div className="feature-action-col">
            <div className="btn-circle-action green-btn disabled">
              <ChevronRight size={22} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
