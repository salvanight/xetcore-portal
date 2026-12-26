import React, { createContext, useContext, useState } from "react";

export interface UserSession {
  name: string;
  email: string;
  walletAddress: string;
  provider: "metamask" | "ubicated-local";
}

interface AuthContextValue {
  user: UserSession | null;
  loginWithEmail: (email: string, name?: string) => void;
  connectWallet: () => Promise<UserSession>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loginWithEmail: () => {},
  connectWallet: async () => {
    throw new Error("AuthProvider not mounted");
  },
  logout: () => {},
});

const STORAGE_KEY = "xetcore-session";
const DEFAULT_DEV_WALLET = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserSession) : null;
    } catch {
      return null;
    }
  });

  const persist = (session: UserSession | null) => {
    setUser(session);
    if (session) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  };

  const loginWithEmail = (email: string, name?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const derivedName = name?.trim() || cleanEmail.split("@")[0];
    persist({
      name: derivedName,
      email: cleanEmail,
      walletAddress: DEFAULT_DEV_WALLET,
      provider: "ubicated-local",
    });
  };

  const connectWallet = async (): Promise<UserSession> => {
    if (window.ethereum) {
      try {
        const accounts = (await window.ethereum.request({ method: "eth_requestAccounts" })) as string[];
        if (accounts && accounts[0]) {
          const session: UserSession = {
            name: `${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`,
            email: "wallet@xetcore.network",
            walletAddress: accounts[0],
            provider: "metamask",
          };
          persist(session);
          return session;
        }
      } catch {
        // Fallback to local Ubicated dev wallet if user rejects or no injected provider
      }
    }
    const fallbackSession: UserSession = {
      name: "Ubicated Dev Wallet",
      email: "dev@xetcore.network",
      walletAddress: DEFAULT_DEV_WALLET,
      provider: "ubicated-local",
    };
    persist(fallbackSession);
    return fallbackSession;
  };

  const logout = () => persist(null);

  return (
    <AuthContext.Provider value={{ user, loginWithEmail, connectWallet, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
