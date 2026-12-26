import React, { useState } from "react";
import { Wallet, Mail, Lock, User, CheckCircle2, ArrowLeft } from "lucide-react";
import { Link, useRouter } from "../lib/router";
import { useAuth } from "../lib/auth";

export function LoginPage() {
  const { search, navigate } = useRouter();
  const { loginWithEmail, connectWallet } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const redirectTo = new URLSearchParams(search).get("redirect") || "/tokens";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginWithEmail(email);
    navigate(redirectTo);
  };

  const handleWallet = async () => {
    setLoading(true);
    try {
      await connectWallet();
      navigate(redirectTo);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-xl border border-border bg-card p-8 shadow-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-bold">Iniciar sesión en XETCore</h1>
          <p className="text-sm text-muted-foreground">
            Conecta tu wallet Web3 o accede con tu cuenta de desarrollador.
          </p>
        </div>

        <button
          type="button"
          onClick={handleWallet}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 h-11 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
        >
          <Wallet className="w-4 h-4" />
          <span>{loading ? "Conectando wallet..." : "Conectar MetaMask / Ubicated Wallet"}</span>
        </button>

        <div className="relative text-center text-xs text-muted-foreground">
          <span className="bg-card px-2 relative z-10">o continúa con correo</span>
          <div className="absolute inset-x-0 top-1/2 border-t border-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Correo electrónico</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dev@xetcore.com"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Contraseña</label>
              <Link to="/recuperar-password" className="text-xs text-muted-foreground hover:text-foreground underline">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-10 rounded-lg border border-border bg-secondary text-secondary-foreground font-medium text-sm hover:opacity-90"
          >
            Iniciar sesión
          </button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          ¿No tienes cuenta?{" "}
          <Link to="/registro" className="font-medium text-foreground underline">
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { navigate } = useRouter();
  const { loginWithEmail } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginWithEmail(email, name);
    navigate("/tokens");
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-xl border border-border bg-card p-8 shadow-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-bold">Crear cuenta XETCore</h1>
          <p className="text-sm text-muted-foreground">
            Únete a la plataforma de desarrollo, Fincoterms y gobernanza DAO.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Nombre completo</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ana Torres"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">Correo electrónico</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ana@xetcore.com"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">Contraseña</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-10 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90"
          >
            Registrarse
          </button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="font-medium text-foreground underline">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RecoverPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-xl border border-border bg-card p-8 shadow-sm space-y-6">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver a iniciar sesión
        </Link>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Recuperar contraseña</h1>
          <p className="text-sm text-muted-foreground">
            Ingresa tu correo para recibir un enlace de restablecimiento.
          </p>
        </div>

        {sent ? (
          <div className="rounded-lg border border-border bg-secondary/50 p-4 flex items-start gap-3 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Enlace enviado</p>
              <p className="text-muted-foreground text-xs mt-1">
                Si existe una cuenta asociada a <strong>{email}</strong>, recibirás instrucciones en breve.
              </p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="space-y-4"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dev@xetcore.com"
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90"
            >
              Enviar enlace de recuperación
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
