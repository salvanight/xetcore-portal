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
  Globe,
} from "lucide-react";
import { Link, useRouter } from "../lib/router";
import { useTheme, type ThemeMode } from "../lib/theme";
import { useAuth } from "../lib/auth";
import { useI18n, type Lang } from "../lib/i18n";

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname, navigate } = useRouter();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useI18n();
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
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

  const navItems = [
    { label: t.nav.home, to: "/" },
    { label: t.nav.cases, to: "/casos" },
    { label: "Whitepaper", to: "/whitepaper" },
    { label: t.nav.dashboard, to: "/dashboard" },
    { label: t.nav.tokens, to: "/tokens" },
    { label: t.nav.blog, to: "/publicaciones" },
    { label: t.nav.docs, to: "/docs" },
    { label: t.nav.dao, to: "/xips" },
  ];

  const langOptions: { id: Lang; short: string; label: string }[] = [
    { id: "es", short: "ES", label: "Español" },
    { id: "en", short: "EN", label: "English" },
    { id: "zh", short: "中文", label: "简体中文" },
  ];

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
    { id: "light", label: t.nav.themeLight, icon: <Sun className="w-4 h-4" /> },
    { id: "dark", label: t.nav.themeDark, icon: <Moon className="w-4 h-4" /> },
    { id: "terminal", label: t.nav.themeTerminal, icon: <Terminal className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-5 min-w-0">
            <Link to="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight shrink-0">
              <img
                src="/xetcore-logo.jpg"
                alt="XETCore Logo"
                className="w-9 h-9 rounded-lg object-cover border border-emerald-500/40 shadow-[0_0_12px_rgba(24,255,0,0.22)]"
              />
              <span>XETCore</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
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
          <div className="flex items-center gap-2 shrink-0">
            {/* Language Selector */}
            <div className="relative">
              <button
                type="button"
                aria-label={t.nav.selectLang}
                onClick={() => {
                  setLangMenuOpen((v) => !v);
                  setThemeMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-border bg-background hover:bg-secondary text-xs sm:text-sm font-medium transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span>{langOptions.find((o) => o.id === lang)?.short}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {langMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-36 rounded-lg border border-border bg-popover text-popover-foreground shadow-lg p-1 z-50"
                  onMouseLeave={() => setLangMenuOpen(false)}
                >
                  {langOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setLang(opt.id);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors ${
                        lang === opt.id
                          ? "bg-secondary font-semibold text-foreground"
                          : "hover:bg-secondary/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-xs opacity-60">{opt.short}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Selector */}
            <div className="relative">
              <button
                type="button"
                aria-label={t.nav.selectTheme}
                onClick={() => {
                  setThemeMenuOpen((v) => !v);
                  setLangMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-border bg-background hover:bg-secondary text-xs sm:text-sm font-medium transition-colors"
              >
                {themeIcon}
                <span className="hidden sm:inline">
                  {theme === "light" ? t.nav.themeLight : theme === "dark" ? t.nav.themeDark : t.nav.themeTerminal}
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
              href="https://github.com/salvanight/xetcore-portal"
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
                  aria-label={t.nav.logout}
                  title={t.nav.logout}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-border hover:bg-secondary"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-9 px-3.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                {t.nav.login}
              </Link>
            )}

            <button
              type="button"
              aria-label="Menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-border hover:bg-secondary"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border bg-background px-4 py-3 space-y-1">
            {navItems.map((item) => (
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
              <div className="flex items-center gap-2.5 font-bold text-lg">
                <img
                  src="/xetcore-logo.jpg"
                  alt="XETCore Logo"
                  className="w-8 h-8 rounded-lg object-cover border border-emerald-500/40"
                />
                <span>XETCore</span>
              </div>
              <p className="text-sm text-muted-foreground">{t.footer.bio}</p>
              <div className="flex items-center gap-3 pt-1 text-sm text-muted-foreground">
                <a href="https://github.com/salvanight/xetcore-portal" target="_blank" rel="noreferrer" className="hover:text-foreground">
                  GitHub
                </a>
                <span>•</span>
                <Link to="/soporte" className="hover:text-foreground">
                  {t.footer.support}
                </Link>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">{t.footer.platform}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/casos" className="hover:text-foreground">{t.nav.cases}</Link></li>
                <li><Link to="/dashboard" className="hover:text-foreground">{t.dashboard.title}</Link></li>
                <li><Link to="/tokens" className="hover:text-foreground">{t.nav.tokens}</Link></li>
                <li><Link to="/publicaciones" className="hover:text-foreground">{t.nav.blog}</Link></li>
                <li><Link to="/docs" className="hover:text-foreground">{t.nav.docs}</Link></li>
                <li><Link to="/xips" className="hover:text-foreground">{t.nav.dao}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">{t.footer.resources}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/docs/guias/primeros-pasos" className="hover:text-foreground">{t.footer.guides}</Link></li>
                <li><Link to="/docs/tutoriales/integrar-xet-a1" className="hover:text-foreground">{t.footer.tutorials}</Link></li>
                <li><Link to="/docs/api/rest" className="hover:text-foreground">{t.footer.apiRest}</Link></li>
                <li><Link to="/docs/ejemplos" className="hover:text-foreground">{t.footer.examples}</Link></li>
                <li><Link to="/docs/faq" className="hover:text-foreground">{t.footer.faq}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">{t.footer.legal}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/privacidad" className="hover:text-foreground">{t.footer.privacy}</Link></li>
                <li><Link to="/terminos" className="hover:text-foreground">{t.footer.terms}</Link></li>
                <li><Link to="/politica-cookies" className="hover:text-foreground">{t.footer.cookies}</Link></li>
                <li><Link to="/soporte" className="hover:text-foreground">{t.footer.supportCenter}</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>{t.footer.rights}</p>
            <a
              href="https://www.xetcore.com"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background hover:bg-secondary text-foreground font-medium transition-colors"
            >
              <img
                src="/favicon-32x32.png"
                alt="XETCore"
                className="w-4 h-4 rounded-sm object-cover"
              />
              <span>www.xetcore.com</span>
            </a>
            <p>Hybrid Web2/Web3 Trade Infrastructure · Polygon Amoy Testnet</p>
          </div>
        </div>
      </footer>

      {/* Cookie Consent Banner */}
      {cookieOpen && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 rounded-xl border border-border bg-card text-card-foreground shadow-2xl p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Cookie className="w-4 h-4" />
              <span>{t.cookie.title}</span>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => saveCookies("essential")}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t.cookie.desc}{" "}
            <Link to="/politica-cookies" className="underline text-foreground">
              {t.cookie.more}
            </Link>
          </p>

          {cookieDetails && (
            <div className="space-y-2 pt-2 border-t border-border text-xs">
              <label className="flex items-center justify-between">
                <span>{t.cookie.necessary}</span>
                <input type="checkbox" checked disabled />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>{t.cookie.functional}</span>
                <input
                  type="checkbox"
                  checked={cookiePrefs.functional}
                  onChange={(e) => setCookiePrefs((p) => ({ ...p, functional: e.target.checked }))}
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>{t.cookie.analytics}</span>
                <input
                  type="checkbox"
                  checked={cookiePrefs.analytics}
                  onChange={(e) => setCookiePrefs((p) => ({ ...p, analytics: e.target.checked }))}
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>{t.cookie.marketing}</span>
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
              {cookieDetails ? t.cookie.hideDetails : t.cookie.showDetails}
            </button>
            <button
              type="button"
              onClick={() => saveCookies("essential")}
              className="text-xs px-2.5 py-1.5 rounded-md border border-border hover:bg-secondary"
            >
              {t.cookie.onlyEssential}
            </button>
            {cookieDetails && (
              <button
                type="button"
                onClick={() => saveCookies("custom")}
                className="text-xs px-2.5 py-1.5 rounded-md border border-border hover:bg-secondary"
              >
                {t.cookie.savePrefs}
              </button>
            )}
            <button
              type="button"
              onClick={() => saveCookies("all")}
              className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90"
            >
              {t.cookie.acceptAll}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
