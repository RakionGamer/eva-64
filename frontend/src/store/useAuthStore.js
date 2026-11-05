// frontend/src/store/useAuthStore.js
import { create } from 'zustand';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

export const useAuthStore = create((set, get) => ({
  currentUser: null,
  isAuthenticated: false,
  authToken: null,
  authError: null,
  isLoading: false,

  login: async (identifierOrEmail, password) => {
    set({ isLoading: true, authError: null });
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: identifierOrEmail, password })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Credenciales inválidas');
      }
      set({
        currentUser: data.user,
        authToken: data.token,
        isAuthenticated: true,
        isLoading: false,
        authError: null
      });
      return { success: true };
    } catch (err) {
      // Si el backend no está disponible en la nube o localmente, permitir acceso demostración con cuentas semilla
      const cleanIdent = (identifierOrEmail || '').trim().toLowerCase();
      const isEstudiante = cleanIdent === 'estudiante@eva64.edu' || cleanIdent === 'est-2026-101';
      const isDocente = cleanIdent === 'docente@eva64.edu' || cleanIdent === 'doc-2026-01';

      if (password === 'eva64pass' && (isEstudiante || isDocente)) {
        const fallbackUser = isDocente
          ? {
              id: 1,
              identificador_academico: 'DOC-2026-01',
              nombres: 'Carlos',
              apellidos: 'Méndez Valenzuela',
              email: 'docente@eva64.edu',
              rol: 'DOCENTE'
            }
          : {
              id: 2,
              identificador_academico: 'EST-2026-101',
              nombres: 'Juan',
              apellidos: 'Pérez Morales',
              email: 'estudiante@eva64.edu',
              rol: 'ESTUDIANTE'
            };

        set({
          currentUser: fallbackUser,
          authToken: 'jwt_offline_session',
          isAuthenticated: true,
          isLoading: false,
          authError: null
        });
        return { success: true };
      }

      set({ isLoading: false, authError: err.message || 'Error de conexión con el servidor' });
      return { success: false, error: err.message };
    }
  },

  guestLogin: () => {
    set({
      currentUser: {
        id: 2,
        identificador_academico: 'EST-2026-101',
        nombres: 'Juan',
        apellidos: 'Pérez Morales',
        email: 'estudiante@eva64.edu',
        rol: 'ESTUDIANTE'
      },
      authToken: 'jwt_guest_session',
      isAuthenticated: true,
      authError: null
    });
  },

  logout: () => {
    set({
      currentUser: null,
      authToken: null,
      isAuthenticated: false,
      authError: null
    });
  }
}));
