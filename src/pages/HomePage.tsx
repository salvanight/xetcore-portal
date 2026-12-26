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

export function HomePage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([api.getBlogPosts(), api.getHealth()]).then(([postsRes, healthRes]) => {
      if (!active) return;
      if (postsRes.status === "fulfilled") setPosts(postsRes.value.posts);
      if (healthRes.status === "fulfilled") setHealth(healthRes.value);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero */}
      <section className="space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-secondary/60 text-xs font-medium">
          <Radio className={`w-3.5 h-3.5 ${health?.status === "ok" ? "text-emerald-500" : "text-amber-500"}`} />
          <span>
            {health?.status === "ok"
              ? `Relayer Dual-L3 en línea · ${Object.keys(health.guildRouter || {}).length} gremios activos`
              : "Plataforma de desarrollo y comunidad XETCore"}
          </span>
        </div>

        <div className="max-w-3xl space-y-4">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            XETCore — Infraestructura Dual-L3, Fincoterms y Comunidad
          </h1>
          <p className="text-lg text-muted-foreground">
            Plataforma unificada de desarrollo para finanzas del comercio internacional (Fincoterms), oráculos optimistas con meta-transacciones, XET-A1 / θ̂Lang, mercado de tokens y gobernanza DAO.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
          >
            <LayoutDashboard className="w-4 h-4" />
            Abrir Fincoterm Dashboard
          </Link>
          <Link
            to="/tokens"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium"
          >
            <Coins className="w-4 h-4" />
            Mercado de Tokens
          </Link>
          <Link
            to="/docs"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium"
          >
            <BookOpen className="w-4 h-4" />
            Documentación
          </Link>
        </div>
      </section>

      {/* Live Ecosystem Status */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>L3 Optimista (Arbitrum)</span>
            <Activity className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold">
            {health?.networks?.arbitrum?.latestBlock && health.networks.arbitrum.latestBlock !== "unreachable"
              ? `Bloque #${health.networks.arbitrum.latestBlock}`
              : "Arbitrum Orbit"}
          </p>
          <p className="text-xs text-muted-foreground">Alto valor · Pruebas de fraude</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>L3 Rápida (Polygon / ZK)</span>
            <ShieldCheck className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold">
            {health?.networks?.polygon?.latestBlock && health.networks.polygon.latestBlock !== "unreachable"
              ? `Bloque #${health.networks.polygon.latestBlock}`
              : "Polygon / ZK Stack"}
          </p>
          <p className="text-xs text-muted-foreground">Finalidad 2–5s · Alta frecuencia</p>
        </div>

        <Link to="/dao" className="rounded-xl border border-border bg-card p-5 space-y-2 hover:bg-secondary/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>DAO XETCore</span>
            <Vote className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold">4,328 Miembros</p>
          <p className="text-xs text-muted-foreground">Propuestas XIP y votación on-chain</p>
        </Link>

        <Link to="/dashboard" className="rounded-xl border border-border bg-card p-5 space-y-2 hover:bg-secondary/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Fincoterm Dashboard</span>
            <LayoutDashboard className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold">4 Casos de Estudio</p>
          <p className="text-xs text-muted-foreground">Trazabilidad, Riesgo y Huella CO₂</p>
        </Link>
      </section>

      {/* XETCore Blog Section (matching v0 home layout, now populated!) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold tracking-tight">XETCore Blog</h2>
            <p className="text-muted-foreground">
              Últimas noticias y actualizaciones sobre la plataforma XETCore, tecnologías emergentes y más.
            </p>
          </div>
          <Link to="/publicaciones" className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline">
            Ver todas las publicaciones <ArrowRight className="w-4 h-4" />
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
