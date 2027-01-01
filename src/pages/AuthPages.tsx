import React, { useState } from "react";
import { Wallet, Mail, Lock, User, CheckCircle2, ArrowLeft, AlertCircle } from "lucide-react";
import { Link, useRouter } from "../lib/router";
import { useAuth } from "../lib/auth";
import { useI18n } from "../lib/i18n";

export function LoginPage() {
  const { t } = useI18n();
  const { search, navigate } = useRouter();
  const { loginWithEmail, connectWallet } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectTo = new URLSearchParams(search).get("redirect") || "/tokens";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setError(null);
    setLoading(true);
    try {
      await loginWithEmail(email, password);
      navigate(redirectTo);
    } catch (err: any) {
      setError(err?.message || "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  const handleWallet = async () => {
    setError(null);
    setLoading(true);
    try {
      await connectWallet();
      navigate(redirectTo);
    } catch (err: any) {
      setError(err?.message || "Error al conectar wallet.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-xl border border-border bg-card p-8 shadow-sm space-y-6">
        <div className="space-y-3 text-center">
          <img
            src="/xetcore-logo.jpg"
            alt="XETCore Logo"
            className="w-14 h-14 mx-auto rounded-xl object-cover border border-emerald-500/40 shadow-[0_0_16px_rgba(24,255,0,0.2)]"
          />
          <h1 className="text-2xl font-bold">{t.auth.loginTitle}</h1>
          <p className="text-sm text-muted-foreground">{t.auth.loginSub}</p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 flex items-start gap-2 text-xs text-red-500">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleWallet}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 h-11 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Wallet className="w-4 h-4" />
          <span>{loading ? t.auth.connecting : t.auth.connectWallet}</span>
        </button>

        <div className="relative text-center text-xs text-muted-foreground">
          <span className="bg-card px-2 relative z-10">{t.auth.orEmail}</span>
          <div className="absolute inset-x-0 top-1/2 border-t border-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">{t.auth.email}</label>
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
              <label className="text-xs font-medium">{t.auth.password}</label>
              <Link to="/recuperar-password" className="text-xs text-muted-foreground hover:text-foreground underline">
                {t.auth.forgot}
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
            disabled={loading}
            className="w-full h-10 rounded-lg border border-border bg-secondary text-secondary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Validando..." : t.nav.login}
          </button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          {t.auth.noAccount}{" "}
          <Link to="/registro" className="font-medium text-foreground underline">
            {t.auth.register}
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { t } = useI18n();
  const { navigate } = useRouter();
  const { registerWithEmail } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim() || !password) return;
    setError(null);
    setLoading(true);
    try {
      await registerWithEmail(name, email, password, website);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.message || "No se pudo completar el registro.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-xl border border-border bg-card p-8 shadow-sm space-y-6">
        <div className="space-y-3 text-center">
          <img
            src="/xetcore-logo.jpg"
            alt="XETCore Logo"
            className="w-14 h-14 mx-auto rounded-xl object-cover border border-emerald-500/40 shadow-[0_0_16px_rgba(24,255,0,0.2)]"
          />
          <h1 className="text-2xl font-bold">{t.auth.registerTitle}</h1>
          <p className="text-sm text-muted-foreground">{t.auth.registerSub}</p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 flex items-start gap-2 text-xs text-red-500">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Anti-bot honeypot */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="space-y-1.5">
            <label className="text-xs font-medium">{t.auth.fullName}</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ana Torres"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">{t.auth.email}</label>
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
            <label className="text-xs font-medium">{t.auth.password}</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Creando cuenta..." : t.auth.registerBtn}
          </button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          {t.auth.hasAccount}{" "}
          <Link to="/login" className="font-medium text-foreground underline">
            {t.nav.login}
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RecoverPasswordPage() {
  const { t } = useI18n();
  const { search, navigate } = useRouter();
  const token = new URLSearchParams(search).get("token") || "";

  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "No se pudo enviar el enlace.");
      }
      setSent(true);
    } catch (err: any) {
      setError(err?.message || "Error al procesar la solicitud.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "No se pudo actualizar la contraseña.");
      }
      setResetDone(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err: any) {
      setError(err?.message || "Error al restablecer la contraseña.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-xl border border-border bg-card p-8 shadow-sm space-y-6">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.auth.backLogin}
        </Link>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">
            {token ? "Nueva contraseña" : t.auth.recoverTitle}
          </h1>
          <p className="text-sm text-muted-foreground">
            {token
              ? "Define tu nueva contraseña de acceso (mínimo 8 caracteres)."
              : t.auth.recoverSub}
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 flex items-start gap-2 text-xs text-red-500">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {token ? (
          resetDone ? (
            <div className="rounded-lg border border-border bg-secondary/50 p-4 flex items-start gap-3 text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Contraseña actualizada</p>
                <p className="text-muted-foreground text-xs mt-1">Redirigiendo a inicio de sesión...</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleConfirmReset} className="space-y-4">
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nueva contraseña (mín. 8 caracteres)"
                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50"
              >
                {loading ? "Actualizando..." : "Guardar nueva contraseña"}
              </button>
            </form>
          )
        ) : sent ? (
          <div className="rounded-lg border border-border bg-secondary/50 p-4 flex items-start gap-3 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">{t.auth.recoverSentTitle}</p>
              <p className="text-muted-foreground text-xs mt-1">{email}</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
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
              disabled={loading}
              className="w-full h-10 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Enviando..." : t.auth.recoverBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
