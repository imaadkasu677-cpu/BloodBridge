import { createContext } from 'react';
import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
  RegisterPayload,
} from '../services/authService';

export interface AuthContextValue {
  user: AuthUser | null;
  session: AuthSession | null;
  isAuthenticated: boolean;
  checkingSession: boolean;
  sessionNotice: string | null;
  justLoggedOut: boolean;
  clearSessionNotice: () => void;
  login: (credentials: LoginCredentials) => Promise<AuthSession>;
  register: (payload: RegisterPayload) => Promise<AuthSession>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
