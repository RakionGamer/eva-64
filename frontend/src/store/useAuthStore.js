// frontend/src/store/useAuthStore.js
import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  currentUser: {
    id: 2,
    identificador_academico: 'EST-2026-101',
    nombres: 'Juan',
    apellidos: 'Pérez Morales',
    email: 'estudiante@eva64.edu',
    rol: 'ESTUDIANTE'
  },
  
  setUser: (user) => set({ currentUser: user }),

  switchRole: (role) => {
    if (role === 'DOCENTE') {
      set({
        currentUser: {
          id: 1,
          identificador_academico: 'DOC-2026-01',
          nombres: 'Carlos',
          apellidos: 'Méndez Valenzuela',
          email: 'docente@eva64.edu',
          rol: 'DOCENTE'
        }
      });
    } else {
      set({
        currentUser: {
          id: 2,
          identificador_academico: 'EST-2026-101',
          nombres: 'Juan',
          apellidos: 'Pérez Morales',
          email: 'estudiante@eva64.edu',
          rol: 'ESTUDIANTE'
        }
      });
    }
  }
}));
