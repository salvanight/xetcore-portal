import React, { useState } from "react";
import {
  Sun,
  Moon,
  Terminal,
  GitBranch,
  Wallet,
  LogOut,
  Menu,
  X,
  Cookie,
  ChevronDown,
  Layers,
} from "lucide-react";
import { Link, useRouter } from "../lib/router";
import { useTheme, type ThemeMode } from "../lib/theme";
import { useAuth } from "../lib/auth";

const NAV_ITEMS = [
  { label: "Inicio", to: "/" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Tokens", to: "/tokens" },
  { label: "Blog", to: "/publicaciones" },
  { label: "Documentación", to: "/docs" },
  { label: "DAO", to: "/dao" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname, navigate } = useRouter();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cookieOpen, setCookieOpen] = useState(() => {
    try {
      return !window.localStorage.getItem("xetcore-cookie-consent");
    } catch {
      return false;
    }
  });
  const [cookieDetails, setCookieDetails] = useState(false);
  const [cookiePrefs, setCookiePrefs] = useState({
    functional: true,
    analytics: true,
    marketing: false,
  });

  const saveCookies = (mode: "all" | "essential" | "custom") => {
    const payload =
      mode === "all"
        ? { necessary: true, functional: true, analytics: true, marketing: true }
        : mode === "essential"
        ? { necessary: true, functional: false, analytics: false, marketing: false }
        : { necessary: true, ...cookiePrefs };
    window.localStorage.setItem("xetcore-cookie-consent", JSON.stringify(payload));
    setCookieOpen(false);
  };

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/";
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  const themeIcon =
    theme === "light" ? (
      <Sun className="w-4 h-4" />
    ) : theme === "dark" ? (
      <Moon className="w-4 h-4" />
    ) : (
      <Terminal className="w-4 h-4" />
    );

  const themeOptions: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: "light", label: "Claro", icon: <Sun className="w-4 h-4" /> },
    { id: "dark", label: "Oscuro", icon: <Moon className="w-4 h-4" /> },
    { id: "terminal", label: "Terminal", icon: <Terminal className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground">
                <Layers className="w-4 h-4" />
              </span>
              <span>XETCore</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive(item.to)
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Theme Selector */}
            <div className="relative">
              <button
                type="button"
                aria-label="Seleccionar tema"
                onClick={() => setThemeMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border bg-background hover:bg-secondary text-sm font-medium transition-colors"
              >
                {themeIcon}
                <span className="hidden sm:inline capitalize">
                  {theme === "light" ? "Claro" : theme === "dark" ? "Oscuro" : "Terminal"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {themeMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-40 rounded-lg border border-border bg-popover text-popover-foreground shadow-lg p-1 z-50"
                  onMouseLeave={() => setThemeMenuOpen(false)}
                >
                  {themeOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setTheme(opt.id);
                        setThemeMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                        theme === opt.id
                          ? "bg-secondary font-semibold text-foreground"
                          : "hover:bg-secondary/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a
              href="https://github.com/salvanight/Xetcore-ecosystem"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-md border border-border hover:bg-secondary transition-colors"
            >
              <GitBranch className="w-4 h-4" />
            </a>

            {user ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate("/tokens")}
                  className="inline-flex items-center gap-2 h-9 px-3 rounded-md bg-secondary text-secondary-foreground text-xs sm:text-sm font-medium hover:opacity-90"
                  title={user.walletAddress}
                >
                  <Wallet className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-border hover:bg-secondary"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                Iniciar sesión
              </Link>
            )}

            <button
              type="button"
              aria-label="Abrir menú"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-border hover:bg-secondary"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm font-medium ${
                  isActive(item.to) ? "bg-secondary text-foreground" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Main */}
      <main className="flex-1">{children}</main>

      {/* 4-Column Footer */}
      <footer className="border-t border-border bg-card text-card-foreground mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-bold text-lg">
                <Layers className="w-5 h-5" />
                <span>XETCore</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Plataforma de desarrollo, finanzas del comercio internacional (Fincoterms) e infraestructura Dual-L3 para tecnologías emergentes.
              </p>
              <div className="flex items-center gap-3 pt-1 text-sm text-muted-foreground">
                <a href="https://github.com/salvanight/Xetcore-ecosystem" target="_blank" rel="noreferrer" className="hover:text-foreground">
                  GitHub
                </a>
                <span>•</span>
                <Link to="/soporte" className="hover:text-foreground">
                  Soporte
                </Link>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">Plataforma</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/dashboard" className="hover:text-foreground">Fincoterm Dashboard</Link></li>
                <li><Link to="/tokens" className="hover:text-foreground">Tokens</Link></li>
                <li><Link to="/publicaciones" className="hover:text-foreground">Blog</Link></li>
                <li><Link to="/docs" className="hover:text-foreground">Documentación</Link></li>
                <li><Link to="/dao" className="hover:text-foreground">DAO</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">Recursos</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/docs/guias/primeros-pasos" className="hover:text-foreground">Guías</Link></li>
                <li><Link to="/docs/tutoriales/integrar-xet-a1" className="hover:text-foreground">Tutoriales</Link></li>
                <li><Link to="/docs/api/rest" className="hover:text-foreground">API REST & Relayer</Link></li>
                <li><Link to="/docs/ejemplos" className="hover:text-foreground">Ejemplos</Link></li>
                <li><Link to="/docs/faq" className="hover:text-foreground">Preguntas frecuentes</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/privacidad" className="hover:text-foreground">Política de privacidad</Link></li>
                <li><Link to="/terminos" className="hover:text-foreground">Términos de servicio</Link></li>
                <li><Link to="/politica-cookies" className="hover:text-foreground">Política de cookies</Link></li>
                <li><Link to="/soporte" className="hover:text-foreground">Centro de soporte</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>© 2026 XETCore. Todos los derechos reservados.</p>
            <p>Dual-L3 Ecosystem · Arbitrum Orbit &amp; ZK Stack</p>
          </div>
        </div>
      </footer>

      {/* Cookie Consent Banner */}
      {cookieOpen && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 rounded-xl border border-border bg-card text-card-foreground shadow-2xl p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Cookie className="w-4 h-4" />
              <span>Configuración de cookies</span>
            </div>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={() => saveCookies("essential")}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Usamos cookies esenciales para guardar tu tema y sesión de wallet, y cookies opcionales para mejorar el ecosistema.{" "}
            <Link to="/politica-cookies" className="underline text-foreground">
              Más información sobre cookies
            </Link>
          </p>

          {cookieDetails && (
            <div className="space-y-2 pt-2 border-t border-border text-xs">
              <label className="flex items-center justify-between">
                <span>Cookies necesarias (siempre activas)</span>
                <input type="checkbox" checked disabled />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Cookies funcionales</span>
                <input
                  type="checkbox"
                  checked={cookiePrefs.functional}
                  onChange={(e) => setCookiePrefs((p) => ({ ...p, functional: e.target.checked }))}
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Cookies analíticas</span>
                <input
                  type="checkbox"
                  checked={cookiePrefs.analytics}
                  onChange={(e) => setCookiePrefs((p) => ({ ...p, analytics: e.target.checked }))}
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Cookies de marketing</span>
                <input
                  type="checkbox"
                  checked={cookiePrefs.marketing}
                  onChange={(e) => setCookiePrefs((p) => ({ ...p, marketing: e.target.checked }))}
                />
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCookieDetails((v) => !v)}
              className="text-xs px-2.5 py-1.5 rounded-md border border-border hover:bg-secondary"
            >
              {cookieDetails ? "Ocultar detalles" : "Mostrar detalles"}
            </button>
            <button
              type="button"
              onClick={() => saveCookies("essential")}
              className="text-xs px-2.5 py-1.5 rounded-md border border-border hover:bg-secondary"
            >
              Solo esenciales
            </button>
            {cookieDetails && (
              <button
                type="button"
                onClick={() => saveCookies("custom")}
                className="text-xs px-2.5 py-1.5 rounded-md border border-border hover:bg-secondary"
              >
                Guardar preferencias
              </button>
            )}
            <button
              type="button"
              onClick={() => saveCookies("all")}
              className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90"
            >
              Aceptar todas
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
