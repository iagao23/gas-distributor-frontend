"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { jwtDecode } from "jwt-decode";
import { authApi } from "@/lib/api/auth.api";
import { clearToken, getToken, setToken } from "@/lib/auth/token";
import { queryClient } from "@/lib/query/queryClient";
import type { LoginDto, LoginResponseDto, UsuarioDto, JwtPayload } from "@/types/auth";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  user: UsuarioDto | null;
  status: AuthStatus;
}

interface AuthContextValue extends AuthState {
  login: (dto: LoginDto) => Promise<void>;
  logout: () => void;
  initSession: (response: LoginResponseDto) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeUser(token: string): UsuarioDto | null {
  try {
    const payload = jwtDecode<JwtPayload>(token);
    if (payload.exp * 1000 < Date.now()) return null;
    return {
      id: payload.sub,
      nome: payload.name,
      email: payload.email,
      perfil: payload.role as UsuarioDto["perfil"],
      tenantId: payload.tenantId,
      tenantNome: "",
      tenantSlug: payload.tenantSlug,
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    status: "loading",
  });

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setState({ user: null, status: "unauthenticated" });
      return;
    }
    const user = decodeUser(token);
    if (!user) {
      clearToken();
      setState({ user: null, status: "unauthenticated" });
      return;
    }
    setState({ user, status: "authenticated" });
  }, []);

  const login = useCallback(async (dto: LoginDto) => {
    const response = await authApi.login(dto);
    setToken(response.token);
    const user = decodeUser(response.token) ?? response.usuario;
    setState({ user: { ...user, tenantNome: response.usuario.tenantNome }, status: "authenticated" });
  }, []);

  const initSession = useCallback((response: LoginResponseDto) => {
    setToken(response.token);
    const user = decodeUser(response.token) ?? response.usuario;
    setState({ user: { ...user, tenantNome: response.usuario.tenantNome }, status: "authenticated" });
  }, []);

  const logout = useCallback(() => {
    clearToken();
    queryClient.clear();
    setState({ user: null, status: "unauthenticated" });
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, initSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
