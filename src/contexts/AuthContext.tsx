import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authApi, usersApi } from '../api';
import type { LoginRequest, RegisterRequest, UserResponse } from '../types';

interface AuthState {
  user: UserResponse | null;
  token: string | null;
  loading: boolean;
  login: (req: LoginRequest) => Promise<UserResponse>;
  register: (req: RegisterRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

const findUserByEmail = async (email: string): Promise<UserResponse | null> => {
  for (const role of ['ADMIN', 'READER'] as const) {
    for (const status of ['ACTIVE', 'LOCKED'] as const) {
      const list = await usersApi
        .filter({ keyword: email, role, status, page: 1, size: 50 })
        .catch(() => [] as UserResponse[]);
      const match = list.find((u) => u.email === email);
      if (match) return match;
    }
  }
  return null;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cachedEmail = localStorage.getItem('email');
    const cachedToken = localStorage.getItem('token');
    if (!cachedEmail || !cachedToken) {
      setLoading(false);
      return;
    }
    findUserByEmail(cachedEmail)
      .then((u) => {
        if (u) setUser(u);
        else {
          localStorage.removeItem('token');
          localStorage.removeItem('email');
          setToken(null);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (req: LoginRequest) => {
    const res = await authApi.login(req);
    localStorage.setItem('token', res.token);
    localStorage.setItem('email', req.email);
    setToken(res.token);
    const u = await findUserByEmail(req.email);
    if (!u) throw new Error('Không tìm thấy thông tin người dùng');
    setUser(u);
    return u;
  };

  const register = async (req: RegisterRequest) => {
    await authApi.register(req);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
