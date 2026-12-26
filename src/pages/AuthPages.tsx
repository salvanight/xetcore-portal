import React, { useState } from "react";
import { Wallet, Mail, Lock, User, CheckCircle2, ArrowLeft } from "lucide-react";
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
        <div className="space-y-3 text-center">
          <img
            src="/xetcore-logo.jpg"
            alt="XETCore Logo"
            className="w-14 h-14 mx-auto rounded-xl object-cover border border-emerald-500/40 shadow-[0_0_16px_rgba(24,255,0,0.2)]"
          />
          <h1 className="text-2xl font-bold">{t.auth.loginTitle}</h1>
          <p className="text-sm text-muted-foreground">{t.auth.loginSub}</p>
        </div>

        <button
          type="button"
          onClick={handleWallet}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 h-11 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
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
            className="w-full h-10 rounded-lg border border-border bg-secondary text-secondary-foreground font-medium text-sm hover:opacity-90"
          >
            {t.nav.login}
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
        <div className="space-y-3 text-center">
          <img
            src="/xetcore-logo.jpg"
            alt="XETCore Logo"
            className="w-14 h-14 mx-auto rounded-xl object-cover border border-emerald-500/40"
          />
          <h1 className="text-2xl font-bold">{t.auth.registerTitle}</h1>
          <p className="text-sm text-muted-foreground">{t.auth.registerSub}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">{t.auth.fullName}</label>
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
            <label className="text-xs font-medium">{t.auth.email}</label>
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
            <label className="text-xs font-medium">{t.auth.password}</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-10 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90"
          >
            {t.auth.registerBtn}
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
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-xl border border-border bg-card p-8 shadow-sm space-y-6">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.auth.backLogin}
        </Link>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">{t.auth.recoverTitle}</h1>
          <p className="text-sm text-muted-foreground">{t.auth.recoverSub}</p>
        </div>

        {sent ? (
          <div className="rounded-lg border border-border bg-secondary/50 p-4 flex items-start gap-3 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">{t.auth.recoverSentTitle}</p>
              <p className="text-muted-foreground text-xs mt-1">{email}</p>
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
              {t.auth.recoverBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
