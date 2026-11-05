// frontend/src/components/ui/EvaLogo.jsx
import React from 'react';

export function EvaLogo({ size = 32, className = '' }) {
  return (
    <div
      className={`eva-logo-icon ${className}`}
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.2), rgba(30, 58, 138, 0.4))',
        border: '1.5px solid rgba(56, 189, 248, 0.6)',
        borderRadius: size > 40 ? '16px' : '10px',
        boxShadow: '0 0 16px rgba(14, 165, 233, 0.35)',
        position: 'relative',
        flexShrink: 0
      }}
    >
      <svg
        width={size * 0.72}
        height={size * 0.72}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Monitor Screen Frame */}
        <rect
          x="3"
          y="4"
          width="26"
          height="18"
          rx="3.5"
          stroke="#38bdf8"
          strokeWidth="2"
          fill="rgba(6, 182, 212, 0.1)"
        />
        {/* Monitor Stand */}
        <path
          d="M13 22L11 27H21L19 22"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Planet Center */}
        <circle cx="16" cy="13" r="3.2" fill="#38bdf8" />
        {/* Orbit Ring */}
        <ellipse
          cx="16"
          cy="13"
          rx="7.5"
          ry="3.2"
          transform="rotate(-26 16 13)"
          stroke="#00f0ff"
          strokeWidth="1.6"
          strokeDasharray="28 4"
        />
      </svg>
    </div>
  );
}
