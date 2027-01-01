import { useEffect, useState } from "react";
import {
  ArrowRight,
  Activity,
  ShieldCheck,
  Coins,
  BookOpen,
  Vote,
  LayoutDashboard,
  Radio,
} from "lucide-react";
import { Link } from "../lib/router";
import { api, type BlogPost, type HealthResponse } from "../lib/api";
import { useI18n } from "../lib/i18n";

export function HomePage() {
  const { t, lang } = useI18n();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([api.getBlogPosts({ lang }), api.getHealth()]).then(([postsRes, healthRes]) => {
      if (!active) return;
      if (postsRes.status === "fulfilled") setPosts(postsRes.value.posts);
      if (healthRes.status === "fulfilled") setHealth(healthRes.value);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [lang]);

  const guildCount = Object.keys(health?.guildRouter || {}).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero with Official XETCore Logo */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-secondary/60 text-xs font-medium">
              <Radio className={`w-3.5 h-3.5 ${health?.status === "ok" ? "text-emerald-500" : "text-amber-500"}`} />
              <span>
                {health?.status === "ok"
                  ? t.home.relayerOnline.replace("{count}", String(guildCount))
                  : t.home.relayerFallback}
              </span>
            </div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full border border-amber-500/30 bg-amber-500/10 text-[11px] font-mono text-amber-600 dark:text-amber-300">
              Polygon Amoy Testnet · L3 Roadmap
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">{t.home.heroTitle}</h1>
            <p className="text-lg text-muted-foreground">{t.home.heroDesc}</p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/casos"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
            >
              <BookOpen className="w-4 h-4" />
              {t.nav.cases} (EIP-1167)
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium"
            >
              <LayoutDashboard className="w-4 h-4" />
              {t.home.ctaDashboard}
            </Link>
            <Link
              to="/tokens"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium"
            >
              <Coins className="w-4 h-4" />
              {t.home.ctaTokens}
            </Link>
            <Link
              to="/whitepaper"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 text-sm font-semibold"
            >
              <BookOpen className="w-4 h-4" />
              Whitepaper Fincoterms™
            </Link>
            <Link
              to="/docs"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium"
            >
              <BookOpen className="w-4 h-4" />
              {t.home.ctaDocs}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-4 flex justify-center lg:justify-end">
          <div className="relative p-3 rounded-2xl bg-black/95 border border-emerald-500/40 shadow-[0_0_40px_rgba(24,255,0,0.18)]">
            <img
              src="/xetcore-logo.jpg"
              alt="XETCore Brand Emblem"
              className="w-48 h-48 sm:w-56 sm:h-56 rounded-xl object-cover"
            />
          </div>
        </div>
      </section>

      {/* Live Ecosystem Status */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t.home.cardArbTitle}</span>
            <Activity className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold">
            {health?.networks?.arbitrum?.latestBlock && health.networks.arbitrum.latestBlock !== "unreachable"
              ? `${health.networks.arbitrum.latestBlock}`
              : "Arbitrum Orbit"}
          </p>
          <p className="text-xs text-muted-foreground">{t.home.cardArbSub}</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t.home.cardPolTitle}</span>
            <ShieldCheck className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold">
            {health?.networks?.polygon?.latestBlock && health.networks.polygon.latestBlock !== "unreachable"
              ? `${health.networks.polygon.latestBlock}`
              : "Polygon / ZK Stack"}
          </p>
          <p className="text-xs text-muted-foreground">{t.home.cardPolSub}</p>
        </div>

        <Link to="/xips" className="rounded-xl border border-border bg-card p-5 space-y-2 hover:bg-secondary/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t.home.cardDaoTitle}</span>
            <Vote className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold">{t.home.cardDaoVal}</p>
          <p className="text-xs text-muted-foreground">{t.home.cardDaoSub}</p>
        </Link>

        <Link to="/dashboard" className="rounded-xl border border-border bg-card p-5 space-y-2 hover:bg-secondary/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t.home.cardDashTitle}</span>
            <LayoutDashboard className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold">{t.home.cardDashVal}</p>
          <p className="text-xs text-muted-foreground">{t.home.cardDashSub}</p>
        </Link>
      </section>

      {/* 3 Caminos Claros (Estilo Protocolo Abierto) */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">¿Cómo empezar en XETCore?</h2>
          <p className="text-sm text-muted-foreground">
            Tres rutas directas según tu perfil: operación comercial, integración técnica o estándares abiertos.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase text-emerald-500 font-semibold">01 · Usar el Ecosistema</span>
              <h3 className="text-lg font-bold">Apps B2B en Producción</h3>
              <p className="text-sm text-muted-foreground">
                Explora las plataformas reales que ya operan sobre la arquitectura híbrida de XETCore: comercio exterior en{" "}
                <strong>Ubicated™</strong>, cumplimiento KYC/KYB en <strong>SafeInver™</strong> y vehículos en{" "}
                <strong>WrapSPV™</strong>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href="https://ubicated.com"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-border hover:bg-secondary"
              >
                ubicated.com ↗
              </a>
              <a
                href="https://www.safeinver.com"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-border hover:bg-secondary"
              >
                safeinver.com ↗
              </a>
              <a
                href="https://www.wrapspv.com"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-border hover:bg-secondary"
              >
                wrapspv.com ↗
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/35 bg-card p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase text-emerald-500 font-semibold">02 · Construir (Developers)</span>
              <h3 className="text-lg font-bold">API Keys, Quickstart &amp; Playground</h3>
              <p className="text-sm text-muted-foreground">
                Genera tu API Key gratuita en segundos, prueba los endpoints en vivo desde el navegador y ancla tu primer Fincoterm en Polygon Amoy en menos de 5 minutos.
              </p>
            </div>
            <Link
              to="/docs"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500 hover:underline pt-2"
            >
              Abrir Developer Hub &amp; Playground <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase text-emerald-500 font-semibold">03 · Participar</span>
              <h3 className="text-lg font-bold">Estándares Abiertos (XIPs)</h3>
              <p className="text-sm text-muted-foreground">
                Propón nuevas plantillas de Incoterms, reglas por gremio o adaptadores de oráculo y participa en la señalización técnica consultiva con tu wallet (EIP-191).
              </p>
            </div>
            <Link
              to="/xips"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:underline pt-2"
            >
              Explorar Propuestas XIP <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Roadmap Transparente por Fases */}
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Roadmap Transparente</h2>
            <p className="text-sm text-muted-foreground">
              Estado real de despliegue del protocolo y la infraestructura híbrida Web2 ↔ Web3.
            </p>
          </div>
          <Link to="/dashboard" className="text-xs font-semibold text-emerald-500 hover:underline">
            Ver telemetría en vivo →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-5 space-y-2">
            <span className="inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-500 font-semibold">
              FASE 1 · ACTIVA HOY
            </span>
            <h3 className="font-bold text-sm">Arquitectura Híbrida + Testnet Amoy</h3>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
              <li>5 contratos desplegados en Polygon Amoy (80002)</li>
              <li>Nodos Watchdog HTTPS Multi-Cloud (GCP + AWS)</li>
              <li>Developer Hub con API Keys self-service y Playground</li>
              <li>3 apps ancla vivas (Ubicated, SafeInver, WrapSPV)</li>
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-background/60 p-5 space-y-2">
            <span className="inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-secondary text-foreground font-semibold">
              FASE 2 · EN PREPARACIÓN
            </span>
            <h3 className="font-bold text-sm">Auditoría, SDK Público &amp; Mainnet</h3>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
              <li>Auditoría externa de contratos + verificación Polygonscan</li>
              <li>Paquete NPM <code className="font-mono">@xetcore/sdk</code> open-source</li>
              <li>Despliegue en Polygon Mainnet (137) con pilotos B2B</li>
              <li>Integración OFAC/AML y pagos fiat/stablecoin regulados</li>
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-background/60 p-5 space-y-2">
            <span className="inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-secondary text-muted-foreground font-semibold">
              FASE 3 · ESCALA
            </span>
            <h3 className="font-bold text-sm">Rollup L3 &amp; Descentralización Progresiva</h3>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
              <li>Rollup L3 dedicado para alta frecuencia logística</li>
              <li>Red distribuida de relayers y operadores de oráculo</li>
              <li>Evolución de XIPs consultivas a gobernanza on-chain</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Flagship Real-World Case Study Banner: Ubicated.com */}
      <section className="rounded-2xl border border-emerald-500/35 bg-gradient-to-r from-emerald-500/10 via-card to-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-500">
            CASO DE ÉXITO EN PRODUCCIÓN · UBICATED.COM × XETCORE
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Ubicated.com lleva los Smart Contracts y Blockchain al Comercio Real sobre XEtcore
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Logística global, verificación KYC/KYB en <strong>SafeInver™</strong>, vehículos{" "}
            <strong>WrapSPV™</strong> y operaciones OTC ancladas en la arquitectura híbrida Web2 +
            Web3 de XEtcore — sin fricción de gas ni exposición de datos privados.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/casos"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Ver Caso de Éxito
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/whitepaper"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-medium hover:bg-secondary"
          >
            <BookOpen className="w-4 h-4" />
            Whitepaper Fincoterms™
          </Link>
        </div>
      </section>

      {/* XETCore Blog Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold tracking-tight">{t.home.blogTitle}</h2>
            <p className="text-muted-foreground">{t.home.blogSub}</p>
          </div>
          <Link to="/publicaciones" className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline">
            {t.home.blogAll} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-52 rounded-xl border border-border bg-card animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                to={`/publicaciones/${post.slug}`}
                className="group rounded-xl border border-border bg-card p-6 flex flex-col justify-between space-y-4 hover:border-foreground/30 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground font-medium">
                      {post.category}
                    </span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="text-lg font-semibold leading-snug group-hover:underline">
                    {post.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-3">{post.excerpt}</p>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
                  <span>{post.author}</span>
                  <span>{post.publishedAt}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
