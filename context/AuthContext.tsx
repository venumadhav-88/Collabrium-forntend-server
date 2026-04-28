
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { User, Role, AuthResponse } from '../types';
import { authApi } from '../services/authApi';

interface JwtPayload {
  sub: string;   // email
  role: string;
  exp: number;
  iat: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; requiresOtp?: boolean }>;
  register: (name: string, email: string, password: string, role: Role) => Promise<{ success: boolean; requiresOtp?: boolean }>;
  verifyRegistrationOtp: (email: string, otp: string) => Promise<boolean>;
  verifyLoginOtp: (email: string, otp: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Run SYNCHRONOUSLY so state is populated BEFORE first render ───────────────
const restoreUserFromToken = (): User | null => {
  try {
    const token = localStorage.getItem('token');
    const userJson = localStorage.getItem('auth_user');
    if (!token || !userJson) return null;

    const decoded = jwtDecode<JwtPayload>(token);
    const nowSec = Date.now() / 1000;

    if (decoded.exp < nowSec) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('auth_user');
      return null;
    }

    return JSON.parse(userJson) as User;
  } catch {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Initialize synchronously — no flash/white screen
  const [user, setUser] = useState<User | null>(() => restoreUserFromToken());
  // isLoading is false from the start since we hydrate synchronously
  const [isLoading] = useState(false);

  const persistAuth = (authData: AuthResponse) => {
    localStorage.setItem('token', authData.token);
    localStorage.setItem('refreshToken', authData.refreshToken);
    const userObj: User = {
      id: String(authData.id),
      name: authData.name,
      email: authData.email,
      role: authData.role,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem('auth_user', JSON.stringify(userObj));
    setUser(userObj);
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; requiresOtp?: boolean }> => {
    try {
      const authData = await authApi.login(email, password);
      if (authData.requiresOtp) {
        return { success: true, requiresOtp: true };
      }
      persistAuth(authData);
      return { success: true, requiresOtp: false };
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Login failed';
      throw new Error(errorMessage);
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: Role
  ): Promise<{ success: boolean; requiresOtp?: boolean }> => {
    try {
      const authData = await authApi.register(name, email, password, role);
      if (authData.requiresOtp) {
        return { success: true, requiresOtp: true };
      }
      persistAuth(authData);
      return { success: true, requiresOtp: false };
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Registration failed';
      throw new Error(errorMessage);
    }
  };

  const verifyRegistrationOtp = async (email: string, otp: string): Promise<boolean> => {
    try {
      const authData = await authApi.verifyRegistrationOtp(email, otp);
      persistAuth(authData);
      return true;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'OTP Verification failed';
      throw new Error(errorMessage);
    }
  };

  const verifyLoginOtp = async (email: string, otp: string): Promise<boolean> => {
    try {
      const authData = await authApi.verifyLoginOtp(email, otp);
      persistAuth(authData);
      return true;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'OTP Verification failed';
      throw new Error(errorMessage);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('auth_user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, verifyRegistrationOtp, verifyLoginOtp, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
