import { useEffect, useState } from "react";
import {
  Key,
  Play,
  Copy,
  Check,
  Trash2,
  Plus,
  Terminal,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../lib/auth";
import { Link } from "../lib/router";

interface ApiKeyRow {
  id: string;
  label: string;
  key_prefix: string;
  request_count: number;
  last_used_at: string | null;
  created_at: string;
}

const PLAYGROUND_ENDPOINTS = [
  {
    id: "health",
    method: "GET",
    path: "/health",
    desc: "Estado de nodos Watchdog Multi-Cloud, bloques Polygon Amoy y contratos desplegados.",
  },
  {
    id: "templates",
    method: "GET",
    path: "/api/templates",
    desc: "Catálogo de plantillas Fincoterm e instancias reales ancladas on-chain.",
  },
  {
    id: "tokens",
    method: "GET",
    path: "/api/tokens",
    desc: "Precios spot en vivo, bloques de red y dirección oficial de XET.",
  },
  {
    id: "portfolio",
    method: "GET",
    path: "/api/portfolio/0x5731Ed813aCDcd0dA643ceb4508EfaCab9A8e48F",
    desc: "Escaneo multi-chain (5 redes: Ethereum, Polygon, Arbitrum, Base, Amoy Testnet).",
  },
  {
    id: "xips",
    method: "GET",
    path: "/api/dao/proposals",
    desc: "Propuestas técnicas XIP y métricas reales de señalización consultiva.",
  },
];

export function DeveloperHub() {
  const { user } = useAuth();

  // Quickstart tabs
  const [snippetTab, setSnippetTab] = useState<"curl" | "ts" | "node">("curl");
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  // API Keys state
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [loadingKeys, setLoadingKeys] = useState(false);
  const [newLabel, setNewLabel] = useState("Sandbox Integration");
  const [creatingKey, setCreatingKey] = useState(false);
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);

  // Playground state
  const [selectedEp, setSelectedEp] = useState(PLAYGROUND_ENDPOINTS[0].id);
  const [pgLoading, setPgLoading] = useState(false);
  const [pgResult, setPgResult] = useState<{
    status: number;
    latencyMs: number;
    body: string;
  } | null>(null);

  const loadKeys = async () => {
    if (!user) return;
    setLoadingKeys(true);
    try {
      const r = await fetch("/api/auth/apikeys", { credentials: "include" });
      if (r.ok) {
        const j = await r.json();
        setKeys(j.keys || []);
      }
    } finally {
      setLoadingKeys(false);
    }
  };

  useEffect(() => {
    if (user) loadKeys();
    else setKeys([]);
  }, [user]);

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setKeyError(null);
    setFreshKey(null);
    setCreatingKey(true);
    try {
      const r = await fetch("/api/auth/apikeys-create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ label: newLabel }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "No se pudo crear la API Key.");
      setFreshKey(j.apiKey);
      setNewLabel("Sandbox Integration");
      await loadKeys();
    } catch (err: any) {
      setKeyError(err?.message || "Error al generar API Key.");
    } finally {
      setCreatingKey(false);
    }
  };

  const handleRevoke = async (id: string) => {
    await fetch("/api/auth/apikeys-revoke", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id }),
    });
    await loadKeys();
  };

  const runPlayground = async () => {
    const ep = PLAYGROUND_ENDPOINTS.find((x) => x.id === selectedEp) || PLAYGROUND_ENDPOINTS[0];
    setPgLoading(true);
    const start = performance.now();
    try {
      const r = await fetch(ep.path);
      const latencyMs = Math.round(performance.now() - start);
      const data = await r.json().catch(() => ({}));
      setPgResult({
        status: r.status,
        latencyMs,
        body: JSON.stringify(data, null, 2),
      });
    } catch (err: any) {
      setPgResult({
        status: 0,
        latencyMs: Math.round(performance.now() - start),
        body: JSON.stringify({ error: err?.message || "Network error" }, null, 2),
      });
    } finally {
      setPgLoading(false);
    }
  };

  const activeKeyPlaceholder = freshKey || "xet_test_tu_api_key_aqui";

  const snippets: Record<"curl" | "ts" | "node", string> = {
    curl: `curl -X POST https://www.xetcore.com/api/fincoterms/create-or-reuse \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${activeKeyPlaceholder}" \\
  -d '{
    "guildId": "PERISHABLES",
    "incoterm": "CIF",
    "currency": "USDC",
    "tranchePcts": [30, 50, 20]
  }'`,
    ts: `const res = await fetch("https://www.xetcore.com/api/fincoterms/create-or-reuse", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "${activeKeyPlaceholder}",
  },
  body: JSON.stringify({
    guildId: "PERISHABLES",
    incoterm: "CIF",
    currency: "USDC",
    tranchePcts: [30, 50, 20],
  }),
});
const { txHash, templateId, explorerUrl } = await res.json();
console.log("Anclado en Polygon Amoy:", explorerUrl);`,
    node: `// Verificar salud del ecosistema y contratos oficiales
const health = await fetch("https://www.xetcore.com/health").then((r) => r.json());
console.log("Polygon Amoy Block:", health.networks.polygon.latestBlock);
console.log("Contratos:", health.contracts);`,
  };

  const copyText = (text: string, onDone: (v: boolean) => void) => {
    navigator.clipboard?.writeText(text);
    onDone(true);
    setTimeout(() => onDone(false), 1800);
  };

  const currentEp = PLAYGROUND_ENDPOINTS.find((x) => x.id === selectedEp) || PLAYGROUND_ENDPOINTS[0];

  return (
    <div className="space-y-6">
      {/* 1. Quickstart 5 minutos */}
      <div className="rounded-xl border border-emerald-500/30 bg-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-500 font-semibold">
              <Terminal className="w-3.5 h-3.5" />
              Developer Quickstart · 5 Minutos
            </span>
            <h2 className="text-xl font-bold mt-1">Ancla tu primer Fincoterm on-chain vía API</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Sin fricción de gas para tus usuarios finales. Envía una petición REST y recibe el hash verificado en Polygon Amoy Testnet.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-border p-1 bg-background">
            {(
              [
                { id: "curl", label: "cURL" },
                { id: "ts", label: "TypeScript" },
                { id: "node", label: "Node.js" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSnippetTab(t.id)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  snippetTab === t.id
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <pre className="rounded-lg border border-border bg-secondary/70 p-4 pr-12 overflow-x-auto text-xs font-mono leading-relaxed">
            <code>{snippets[snippetTab]}</code>
          </pre>
          <button
            type="button"
            onClick={() => copyText(snippets[snippetTab], setCopiedSnippet)}
            className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-background/90 hover:bg-secondary text-[11px] font-medium"
          >
            {copiedSnippet ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedSnippet ? "Copiado" : "Copiar"}
          </button>
        </div>
      </div>

      {/* 2. API Keys Self-Service + Playground en 2 columnas */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* API Keys */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <Key className="w-4 h-4 text-emerald-500" />
                API Keys Self-Service (Sandbox Testnet)
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Aumenta tu cuota a 5 despliegues/hora con trazabilidad de llamadas. Se almacena solo su hash SHA-256.
              </p>
            </div>
          </div>

          {!user ? (
            <div className="rounded-lg border border-dashed border-border bg-secondary/30 p-5 text-center space-y-3">
              <p className="text-xs text-muted-foreground">
                Inicia sesión con tu cuenta o MetaMask para generar hasta 5 API Keys gratuitas al instante.
              </p>
              <Link
                to="/login?redirect=/docs"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90"
              >
                <Key className="w-3.5 h-3.5" />
                Iniciar sesión y crear API Key
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <form onSubmit={handleCreateKey} className="flex gap-2">
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Nombre de la clave (ej. ERP Aduanal)"
                  className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="submit"
                  disabled={creatingKey}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 disabled:opacity-50 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {creatingKey ? "Creando..." : "Generar Key"}
                </button>
              </form>

              {keyError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-2.5 text-xs text-red-500 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{keyError}</span>
                </div>
              )}

              {freshKey && (
                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 space-y-2">
                  <p className="text-[11px] font-semibold text-emerald-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Guarda esta clave ahora — no se volverá a mostrar:
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-xs font-mono bg-background px-2.5 py-1.5 rounded border border-border break-all">
                      {freshKey}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyText(freshKey, setCopiedKey)}
                      className="h-8 px-2.5 rounded border border-border bg-background hover:bg-secondary text-xs font-medium shrink-0"
                    >
                      {copiedKey ? "Copiada" : "Copiar"}
                    </button>
                  </div>
                </div>
              )}

              {loadingKeys ? (
                <div className="h-16 rounded-lg bg-secondary/40 animate-pulse" />
              ) : keys.length === 0 ? (
                <p className="text-xs text-muted-foreground">Aún no tienes API Keys activas.</p>
              ) : (
                <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
                  {keys.map((k) => (
                    <div key={k.id} className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs bg-background/50">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{k.label}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {k.key_prefix} · {k.request_count} llamadas
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRevoke(k.id)}
                        title="Revocar API Key"
                        className="p-1.5 rounded hover:bg-red-500/15 text-muted-foreground hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live API Playground */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2">
              <Play className="w-4 h-4 text-emerald-500" />
              Playground Interactivo en Vivo
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Ejecuta peticiones reales contra los endpoints productivos de <code className="font-mono">www.xetcore.com</code>.
            </p>
          </div>

          <div className="flex gap-2">
            <select
              value={selectedEp}
              onChange={(e) => setSelectedEp(e.target.value)}
              className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {PLAYGROUND_ENDPOINTS.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  {ep.method} {ep.path}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={runPlayground}
              disabled={pgLoading}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 disabled:opacity-50 shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              {pgLoading ? "Probando..." : "Ejecutar"}
            </button>
          </div>

          <p className="text-xs text-muted-foreground">{currentEp.desc}</p>

          {pgResult ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className={pgResult.status >= 200 && pgResult.status < 300 ? "text-emerald-500 font-semibold" : "text-red-500"}>
                  HTTP {pgResult.status || "ERR"}
                </span>
                <span className="text-muted-foreground">{pgResult.latencyMs} ms</span>
              </div>
              <pre className="rounded-lg border border-border bg-secondary/70 p-3 max-h-56 overflow-auto text-[11px] font-mono leading-relaxed">
                <code>{pgResult.body}</code>
              </pre>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-secondary/20 p-4 text-center text-xs text-muted-foreground">
              Pulsa <strong>Ejecutar</strong> para inspeccionar la respuesta JSON real en tiempo real.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
