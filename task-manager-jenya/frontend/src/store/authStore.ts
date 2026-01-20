import { create } from 'zustand';

type Role = 'user' | 'admin';

type AuthState = {
  token: string | null;
  email: string | null;
  role: Role | null;
  setAuth: (token: string, email: string, role: Role) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  email: localStorage.getItem('email'),
  role: (localStorage.getItem('role') as Role | null) ?? null,
  setAuth: (token, email, role) => {
    localStorage.setItem('token', token);
    localStorage.setItem('email', email);
    localStorage.setItem('role', role);
    set({ token, email, role });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('role');
    set({ token: null, email: null, role: null });
  }
}));
