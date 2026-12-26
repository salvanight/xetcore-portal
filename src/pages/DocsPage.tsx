import { useEffect, useMemo, useRef, useState } from "react";
import { Search, BookOpen, Code2, TerminalSquare, HelpCircle, ArrowLeft, ArrowRight, Layers } from "lucide-react";
import { Link, useRouter } from "../lib/router";

interface DocArticle {
  path: string;
  section: "Guías" | "Tutoriales" | "API" | "Ejemplos";
  title: string;
  summary: string;
  body: string[];
  code?: string;
}

const DOC_ARTICLES: DocArticle[] = [
  {
    path: "/docs/guias/primeros-pasos",
    section: "Guías",
    title: "Primeros pasos con XETCore",
    summary: "Configura tu entorno local con Hardhat, el Relayer Dual-L3 y el Fincoterm Dashboard en menos de 5 minutos.",
    body: [
      "El ecosistema XETCore combina contratos Fincoterm en Solidity, un Oráculo Optimista con meta-transacciones EIP-712, capas de liquidación Dual-L3 (Arbitrum Orbit + Polygon / ZK Stack) y un portal unificado.",
      "Para levantar el stack local completo utiliza el script local-deploy.ps1 en la raíz del repositorio, que inicia el nodo Hardhat, despliega los contratos y levanta el Relayer en http://localhost:3005."
    ],
    code: `# 1. Desplegar contratos y relayer local
./local-deploy.ps1

# 2. Iniciar el portal unificado XETCore
cd Xetcore-dashboard
npm install && npm run dev`,
  },
  {
    path: "/docs/tutoriales/integrar-xet-a1",
    section: "Tutoriales",
    title: "Integrar XET-A1 con el Oráculo Optimista",
    summary: "Envía aserciones verificables desde el motor XET-A1 hacia XetcoreOptimisticOracle sin pagar gas en el cliente.",
    body: [
      "XET-A1 genera hashes deterministas de 32 bytes (claimHash) para validar eventos de cómputo y telemetría logística.",
      "El operador firma el payload con EIP-712 y lo envía al endpoint POST /relay del Dual-Network Relayer indicando el gremio (ej. FOOD_DRY o BULK_ENERGY)."
    ],
    code: `const res = await fetch("http://localhost:3005/relay", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.RELAYER_API_KEY
  },
  body: JSON.stringify({
    claimHash: "0x" + "a1".repeat(32),
    identifier: "FOOD_DRY",
    signature: eip712Signature
  })
});`,
  },
  {
    path: "/docs/tutoriales/usar-theta-lang",
    section: "Tutoriales",
    title: "Usar θ̂Lang para reglas Fincoterm verificables",
    summary: "Define condiciones de entrega, temperatura y liberación de escrow usando el DSL determinista θ̂Lang.",
    body: [
      "θ̂Lang permite declarar políticas verificables que el runtime tiny_transformer / void_logic evalúa antes de emitir una firma hacia el oráculo.",
      "Cada regla produce una prueba reproducible que puede auditarse tanto en el Fincoterm Dashboard como en disputas optimistas."
    ],
    code: `rule cold_chain_vaccine {
  require sensor.temp_c >= 2.0 && sensor.temp_c <= 8.0;
  require customs.clearance == "APPROVED";
  on_pass -> release_escrow(100%);
  on_fail -> trigger_dispute(bond: 250 XET);
}`,
  },
  {
    path: "/docs/tutoriales/implementar-atp-terminal",
    section: "Tutoriales",
    title: "Implementar ATP Terminal en operaciones portuarias",
    summary: "Conecta lectores IoT y terminales de inspección con ATP Terminal para firmar evidencias en campo.",
    body: [
      "ATP Terminal actúa como puente ligero entre dispositivos de borde (fincoterm_edge) y ubicated-wallet.",
      "Soporta modo offline con cola de firmas y sincronización automática con el Dual-Network Relayer al recuperar conectividad."
    ],
    code: `atp-terminal init --guild PERISHABLES --relayer http://localhost:3005
atp-terminal attest --shipment CO-CAF-2026 --status DELIVERED`,
  },
  {
    path: "/docs/api/rest",
    section: "API",
    title: "API REST v2 & Relayer Endpoints",
    summary: "Referencia completa de los endpoints activos en el Relayer (puerto 3005): /health, /relay, /api/tokens, /api/blog/posts y /api/dao/proposals.",
    body: [
      "La API REST de XETCore soporta autenticación por API Key (cabecera x-api-key) para endpoints transaccionales (/relay) y acceso público de lectura para telemetría, tokens, blog y propuestas DAO.",
      "En desarrollo local, Vite reenvía automáticamente /api/* y /health hacia http://localhost:3005."
    ],
    code: `GET  /health                     # Estado Dual-L3 (Arbitrum + Polygon)
GET  /api/tokens                 # Mercado de tokens y suministro on-chain
GET  /api/portfolio/:address     # Balances ERC-20 y meta-tx por wallet
GET  /api/blog/posts             # Artículos y categorías del blog
GET  /api/dao/proposals          # Métricas y propuestas de la DAO
POST /api/dao/proposals/:id/vote # Emitir voto ponderado por XET
POST /relay                      # Patrocinio de meta-tx EIP-712`,
  },
  {
    path: "/docs/api/graphql",
    section: "API",
    title: "API GraphQL & Subgraph de Fincoterm",
    summary: "Consulta contratos Fincoterm, hitos de trazabilidad y eventos del Oráculo mediante el Subgraph incluido en Fincoterm-main/subgraph.",
    body: [
      "El esquema GraphQL indexa eventos de FincotermUniversal y XetcoreOptimisticOracle en tiempo real para consultas analíticas y auditoría ESG.",
      "Puedes combinar consultas de envíos, penalizaciones y métricas de huella de carbono en una sola petición."
    ],
    code: `query ActiveShipments {
  fincoterms(first: 10, orderBy: createdAt, orderDirection: desc) {
    id
    guild
    settlementNetwork
    escrowAmount
    carbonScore
    status
  }
}`,
  },
  {
    path: "/docs/api/websockets",
    section: "API",
    title: "WebSockets & Eventos en Tiempo Real",
    summary: "Suscríbete a confirmaciones de bloques, aserciones del oráculo y cambios de estado en envíos Fincoterm.",
    body: [
      "Los clientes pueden suscribirse vía ethers.js WebSocketProvider a los eventos AssertionMade y SettlementReleased emitidos por los contratos en Arbitrum Orbit y Polygon.",
      "Esto permite actualizar paneles operativos y alertas de cadena de frío con latencia sub-segundo."
    ],
    code: `oracle.on("AssertionMade", (assertionId, guild, asserter) => {
  console.log("Nueva aserción verificada:", assertionId, guild);
});`,
  },
  {
    path: "/docs/api/sdks",
    section: "API",
    title: "SDKs Oficiales (TypeScript, Rust/WASM)",
    summary: "Integra ubicated-wallet y el runtime tiny_transformer directamente en aplicaciones web o móviles.",
    body: [
      "El ecosistema incluye ubicated-wallet (TypeScript + ethers.js v6) para firmas EIP-712 sin custodia y tiny_transformer (Rust + WASM) para validación determinista en el navegador.",
      "Ambos paquetes están disponibles directamente dentro del monorepo Xetcore-ecosystem."
    ],
    code: `import { UbicatedProvider } from "ubicated-wallet";

const provider = new UbicatedProvider({ relayerUrl: "http://localhost:3005" });
await provider.signAndRelay({ guild: "FOOD_DRY", claimHash });`,
  },
  {
    path: "/docs/ejemplos",
    section: "Ejemplos",
    title: "Ejemplos de Referencia y Casos de Estudio",
    summary: "Explora los 4 casos de estudio interactivos del Fincoterm Dashboard: Café Colombiano, Paneles Solares, Vacunas y Cobalto Ético.",
    body: [
      "Cada caso de estudio en /dashboard muestra el ciclo de vida completo de un contrato Fincoterm: trazabilidad por etapas, matriz de riesgo/cumplimiento y cálculo de huella de carbono.",
      "Puedes cambiar entre los 4 sectores desde el selector lateral del Fincoterm Dashboard."
    ],
  },
  {
    path: "/docs/faq",
    section: "Guías",
    title: "Preguntas Frecuentes (FAQ)",
    summary: "Respuestas rápidas sobre la arquitectura Dual-L3, costos de gas, seguridad del oráculo y participación en la DAO.",
    body: [
      "¿Cuándo usa XETCore Arbitrum vs Polygon? Gremios de alto valor (BULK_ENERGY, MINING, PHARMA, INSURANCE) se enrutan a Arbitrum; gremios de alta frecuencia o perecederos (PERISHABLES, FOOD_DRY, SEAFOOD) se enrutan a Polygon.",
      "¿Necesito ETH o POL para operar? No. El Dual-Network Relayer patrocina el gas de las meta-transacciones firmadas vía EIP-712.",
      "¿Cómo participo en la DAO? Conecta tu wallet en /login o /tokens y vota directamente en las propuestas activas en /dao."
    ],
  },
];

export function DocsPage({ subPath }: { subPath?: string }) {
  const { navigate } = useRouter();
  const [tab, setTab] = useState<"Todo" | "Guías" | "Tutoriales" | "API" | "Ejemplos">("Todo");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const normalizedSub = subPath ? decodeURIComponent(subPath).toLowerCase() : "";

  const activeArticle = useMemo(() => {
    if (!normalizedSub) return null;
    const full = `/docs/${normalizedSub}`;
    const exact = DOC_ARTICLES.find((a) => a.path.toLowerCase() === full);
    if (exact) return exact;
    if (normalizedSub === "guias" || normalizedSub === "guías") return DOC_ARTICLES[0];
    if (normalizedSub === "tutoriales") return DOC_ARTICLES[1];
    if (normalizedSub === "api") return DOC_ARTICLES[4];
    return null;
  }, [normalizedSub]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOC_ARTICLES.filter((a) => {
      const matchTab = tab === "Todo" || a.section === tab;
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.body.some((b) => b.toLowerCase().includes(q));
      return matchTab && matchQuery;
    });
  }, [tab, query]);

  const activeIdx = activeArticle ? DOC_ARTICLES.findIndex((a) => a.path === activeArticle.path) : -1;
  const prevArticle = activeIdx > 0 ? DOC_ARTICLES[activeIdx - 1] : null;
  const nextArticle = activeIdx >= 0 && activeIdx < DOC_ARTICLES.length - 1 ? DOC_ARTICLES[activeIdx + 1] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-4 space-y-4">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <BookOpen className="w-4 h-4" />
              <span>Documentación</span>
            </div>
            {(["Guías", "Tutoriales", "API", "Ejemplos"] as const).map((sec) => (
              <div key={sec} className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-2">{sec}</p>
                {DOC_ARTICLES.filter((a) => a.section === sec).map((a) => {
                  const isCurrent = activeArticle?.path === a.path;
                  return (
                    <Link
                      key={a.path}
                      to={a.path}
                      className={`block px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                        isCurrent ? "bg-secondary font-semibold text-foreground" : "text-muted-foreground hover:bg-secondary/50"
                      }`}
                    >
                      {a.title}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-8">
          {/* Header + Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {activeArticle ? activeArticle.title : "Documentación"}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                {activeArticle
                  ? activeArticle.summary
                  : "Guías, tutoriales de XET-A1 / θ̂Lang / ATP Terminal y referencia completa de la API Dual-L3."}
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (activeArticle) navigate("/docs");
                }}
                placeholder="Buscar en la documentación..."
                className="w-full h-10 pl-9 pr-14 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] px-1.5 py-0.5 rounded border border-border text-muted-foreground font-mono">
                ⌘ K
              </kbd>
            </div>
          </div>

          {activeArticle ? (
            <div className="space-y-6">
              <div className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-secondary text-xs font-medium">
                  {activeArticle.section}
                </span>
                {activeArticle.body.map((paragraph, i) => (
                  <p key={i} className="text-sm sm:text-base leading-relaxed text-foreground/90">
                    {paragraph}
                  </p>
                ))}
                {activeArticle.code && (
                  <pre className="rounded-lg border border-border bg-secondary/70 p-4 overflow-x-auto text-xs font-mono leading-relaxed">
                    <code>{activeArticle.code}</code>
                  </pre>
                )}
              </div>

              <div className="flex items-center justify-between gap-4">
                {prevArticle ? (
                  <Link
                    to={prevArticle.path}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-sm"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Anterior: {prevArticle.title}</span>
                  </Link>
                ) : (
                  <Link
                    to="/docs"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-sm"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Índice</span>
                  </Link>
                )}
                {nextArticle && (
                  <Link
                    to={nextArticle.path}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-sm"
                  >
                    <span>Siguiente: {nextArticle.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-2">
                {(["Todo", "Guías", "Tutoriales", "API", "Ejemplos"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                      tab === t
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border bg-card hover:bg-secondary"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((article) => (
                  <Link
                    key={article.path}
                    to={article.path}
                    className="rounded-xl border border-border bg-card p-5 space-y-2.5 hover:border-foreground/30 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="px-2 py-0.5 rounded bg-secondary font-medium">{article.section}</span>
                      {article.section === "API" ? (
                        <Code2 className="w-4 h-4" />
                      ) : article.section === "Tutoriales" ? (
                        <TerminalSquare className="w-4 h-4" />
                      ) : (
                        <Layers className="w-4 h-4" />
                      )}
                    </div>
                    <h2 className="font-semibold text-base">{article.title}</h2>
                    <p className="text-xs text-muted-foreground leading-relaxed">{article.summary}</p>
                  </Link>
                ))}
              </div>
            </>
          )}

          {/* Support CTA */}
          <div className="rounded-xl border border-border bg-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <HelpCircle className="w-5 h-5 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-sm">¿Necesitas ayuda técnica adicional?</h3>
                <p className="text-xs text-muted-foreground">
                  Consulta nuestras preguntas frecuentes o abre un ticket directo con el equipo de ingeniería.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link to="/docs/faq" className="h-9 px-3.5 inline-flex items-center rounded-lg border border-border hover:bg-secondary text-xs font-medium">
                Preguntas frecuentes
              </Link>
              <Link to="/soporte" className="h-9 px-3.5 inline-flex items-center rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90">
                Contactar soporte
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
