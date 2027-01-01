import React, { createContext, useContext, useEffect, useState } from "react";

export interface UserSession {
  id?: string;
  name: string;
  email: string;
  walletAddress: string;
  provider: "metamask" | "email" | "ubicated-local";
  role?: string;
}

interface AuthContextValue {
  user: UserSession | null;
  authLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<UserSession>;
  registerWithEmail: (name: string, email: string, password: string, honeypot?: string) => Promise<UserSession>;
  connectWallet: () => Promise<UserSession>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  authLoading: true,
  loginWithEmail: async () => {
    throw new Error("AuthProvider not mounted");
  },
  registerWithEmail: async () => {
    throw new Error("AuthProvider not mounted");
  },
  connectWallet: async () => {
    throw new Error("AuthProvider not mounted");
  },
  logout: async () => {},
});

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { authenticated: false, user: null }))
      .then((data) => {
        if (!active) return;
        if (data?.authenticated && data?.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loginWithEmail = async (email: string, password: string): Promise<UserSession> => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.user) {
      throw new Error(data?.error || "Credenciales inválidas.");
    }
    setUser(data.user);
    return data.user;
  };

  const registerWithEmail = async (
    name: string,
    email: string,
    password: string,
    honeypot = ""
  ): Promise<UserSession> => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, email, password, website: honeypot }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.user) {
      throw new Error(data?.error || "No se pudo crear la cuenta.");
    }
    setUser(data.user);
    return data.user;
  };

  const connectWallet = async (): Promise<UserSession> => {
    if (!window.ethereum) {
      throw new Error("No se detectó MetaMask u otra wallet Web3 en tu navegador.");
    }
    const accounts = (await window.ethereum.request({ method: "eth_requestAccounts" })) as string[];
    const address = accounts?.[0];
    if (!address) {
      throw new Error("Conexión de wallet cancelada por el usuario.");
    }

    const message = `XETCore Network Authentication\nAddress: ${address}\nTimestamp: ${new Date().toISOString()}`;
    const signature = (await window.ethereum.request({
      method: "personal_sign",
      params: [message, address],
    })) as string;

    const res = await fetch("/api/auth/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ address, message, signature }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.user) {
      throw new Error(data?.error || "No se pudo verificar la firma de tu wallet.");
    }
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {
      // Ignore network errors during logout
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, authLoading, loginWithEmail, registerWithEmail, connectWallet, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
