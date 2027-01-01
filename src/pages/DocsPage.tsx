import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  BookOpen,
  Code2,
  TerminalSquare,
  HelpCircle,
  ArrowLeft,
  ArrowRight,
  Layers,
  CheckCircle2,
  Cpu,
} from "lucide-react";
import { Link, useRouter } from "../lib/router";
import { useI18n } from "../lib/i18n";
import { DeveloperHub } from "../components/DeveloperHub";

interface DocArticle {
  path: string;
  section: "Guías" | "Tutoriales" | "API" | "Ejemplos";
  title: string;
  summary: string;
  steps?: string[];
  body: string[];
  table?: { headers: string[]; rows: string[][] };
  code?: string;
}

const DOC_ARTICLES: DocArticle[] = [
  {
    path: "/docs/guias/primeros-pasos",
    section: "Guías",
    title: "1. Primeros pasos y cómo utilizar XETCore",
    summary: "Guía operativa completa desde el arranque del ecosistema hasta la liquidación de tu primer contrato Fincoterm sin pagar gas en el cliente.",
    steps: [
      "Levanta o conéctate al entorno (Hardhat / Arbitrum / Polygon) y verifica que el Relayer responda 200 OK en /health.",
      "Entra a /casos o Ubicated SaaS y configura los parámetros del embarque (Gremio, Incoterm, Moneda USDC.e y Tramos).",
      "Ejecuta FincotermFactory.createOrReuseFincoterm(): si el formato es nuevo lo registra; si ya existe despliega un clon EIP-1167 ahorrando ~75% de gas.",
      "El comprador aprueba el saldo en USDC.e y el forwarder recibe automáticamente el evento ShippingInstructionGenerated.",
      "En cada hito logístico, el operador firma con EIP-712 (sin ETH/POL); el Relayer envía la aserción a XetcoreOptimisticOracle y libera el 90% + 10% garantía H7."
    ],
    body: [
      "XETCore está diseñado para que exportadores, importadores, agentes aduanales y transportistas operen contratos inteligentes de comercio exterior con la misma facilidad de un SaaS tradicional.",
      "Toda factura comercial puede denominarse y liquidarse en USDC.e (eliminando riesgo cambiario cripto), mientras que XET se emplea internamente para bonos de veracidad del Oráculo Optimista y votación en la DAO."
    ],
    code: `# 1. Levantar todo el ecosistema local (Nodo + Contratos + Factory + Relayer)
./local-deploy.ps1

# 2. Abrir el Portal Unificado XETCore (http://localhost:5173)
cd Xetcore-dashboard
npm run dev

# 3. Abrir Ubicated Logistics SaaS UI (http://localhost:8080/app.html)
cd ../ubicated
npx http-server -p 8080 --cors`,
  },
  {
    path: "/docs/guias/fincoterm-factory",
    section: "Guías",
    title: "2. Constructor Inteligente FincotermFactory (EIP-1167)",
    summary: "Cómo funciona el registro automático de plantillas: crea formatos inéditos y reutiliza formatos existentes con ~75% de ahorro de gas.",
    steps: [
      "Cálculo de huella estructural: templateId = keccak256(guildId, incoterm, currency, tranchePcts, conditionCount).",
      "Si templateExists(templateId) == false → Registra TemplateRecord en el catálogo on-chain y emite TemplateCreated.",
      "Si templateExists(templateId) == true → Incrementa usageCount, emite TemplateReused y despliega un Minimal Proxy EIP-1167 de 45 bytes.",
      "Cada clon mantiene almacenamiento 100% aislado (comprador, vendedor, saldo escrow, disputas y documentos propios)."
    ],
    body: [
      "En lugar de programar o desplegar un contrato pesado de ~3.84M de gas por cada contenedor exportado, FincotermFactory separa la lógica maestra (FincotermUniversalCloneable) de los datos particulares de cada operación.",
      "Además de createOrReuseFincoterm(), los integradores pueden llamar instantiateFromTemplate(templateId, dealParams, conditionHashes) para instanciar en 1 clic cualquier formato certificado del catálogo."
    ],
    code: `// Llamada vía API REST del Relayer / Portal:
POST /api/fincoterms/create-or-reuse
{
  "guildId": "PERISHABLES",
  "incoterm": "DAP",
  "currency": "USDC.e",
  "tranchePcts": [40, 60],
  "totalValue": "28000",
  "originCountry": "CO",
  "destCountry": "US"
}

// Respuesta:
// Primera vez  -> action: "CREATED_NEW_TEMPLATE"  (wasNewTemplate: true)
// Segunda vez+ -> action: "REUSED_EXISTING_TEMPLATE" (wasNewTemplate: false, ~978k gas)`,
  },
  {
    path: "/docs/guias/enrutamiento-dual-l3",
    section: "Guías",
    title: "3. Matriz Dual-L3: Los 16 Gremios Industriales",
    summary: "Tabla oficial de enrutamiento automático entre Arbitrum Orbit/One (alto valor y pruebas de fraude) y Polygon PoS/ZK (alta frecuencia y 2–5s de finalidad).",
    body: [
      "El Xetcore Dual-Network Relayer y el Oráculo Optimista clasifican cada operación en uno de los 16 gremios estándar según valor unitario, urgencia logística y requisitos regulatorios.",
      "Los gremios de infraestructura pesada, energía, minería, seguros y farmacéutica priorizan seguridad de pruebas de fraude en Arbitrum; los gremios perecederos, alimentos, retail y carga frecuente priorizan finalidad en segundos y costos sub-centavo en Polygon."
    ],
    table: {
      headers: ["Gremio (Guild ID)", "Red Asignada", "Perfil Operativo", "Bono / Ventana Estándar"],
      rows: [
        ["BULK_ENERGY", "Arbitrum Orbit / One", " Energía, solar utility, LNG ($500k+)", "500 XET · Disputa extendida"],
        ["MINING", "Arbitrum Orbit / One", "Minerales críticos, cobre, litio + ESG", "500 XET · Disputa extendida"],
        ["PHARMA", "Arbitrum Orbit / One", "Vacunas, biológicos regulados GDP", "300 XET · Alta trazabilidad"],
        ["INSURANCE", "Arbitrum Orbit / One", "Pólizas marítimas y garantías ECA", "300 XET · Pruebas de fraude"],
        ["AEROSPACE / AUTOMOTIVE", "Arbitrum Orbit / One", "Componentes aeronáuticos y OEM", "250 XET · Pruebas de fraude"],
        ["LOGISTICS", "Arbitrum Orbit / One", "Gremio general por defecto", "100 XET · Fast Path 12h"],
        ["PERISHABLES / SEAFOOD", "Polygon PoS / ZK", "Fruta fresca, flores, pesca en frío", "50 USDC.e · Finalidad 2–5s"],
        ["FOOD_DRY", "Polygon PoS / ZK", "Café verde, cacao, granos secos", "75 XET · Fast Path 12h"],
        ["FREIGHT / RETAIL / TEXTILES", "Polygon PoS / ZK", "Carga LTL/FTL, moda, e-commerce", "75 XET · Alto volumen"],
        ["ELECTRONICS / CONSTRUCTION / CHEMICAL", "Polygon PoS / ZK", "Semiconductores, acero, insumos", "100 XET · Finalidad rápida"],
      ],
    },
  },
  {
    path: "/docs/guias/roles-y-garantia",
    section: "Guías",
    title: "4. Guía por Rol, Seguridad de Tesorería y Garantía 90/10",
    summary: "Responsabilidades de Vendedor, Comprador, Forwarder, Oráculo y Banco, más la regla H7 de retención por vicios ocultos.",
    steps: [
      "Vendedor (Seller / Owner): Recibe el 90% de cada tramo al instante tras confirmarse la condición y reclama el 10% de garantía pasados 30 días (claimWarranty).",
      "Comprador (Buyer) o Banco (FinancingBank): Fondea/aprueba el token de pago; puede liberar voluntariamente el 10% de garantía antes de los 30 días o confirmar cierre (confirmSettlement).",
      "Agente de Carga (Forwarder): Recibe la Shipping Instruction on-chain y firma acuse con acknowledgeShippingInstruction().",
      "Tesorería XET en Mainnet: Separación estricta entre Treasury Admin en frío (DEFAULT_ADMIN_ROLE + MINTER_ROLE) y la wallet operativa del Relayer."
    ],
    body: [
      "Cada tramo liberado aplica automáticamente la protección H7 (Vicios Ocultos): el 90% se transfiere de inmediato al exportador y el 10% queda retenido durante 30 días.",
      "Si surge una discrepancia documental o de calidad, cualquiera de las partes autorizadas puede ejecutar raiseDispute(reason), congelando pagos hasta la resolución o el escape hatch público tras 30 días."
    ],
  },
  {
    path: "/docs/tutoriales/integrar-xet-a1",
    section: "Tutoriales",
    title: "Integrar XET-A1 y Meta-Transacciones con el Relayer",
    summary: "Envía aserciones firmadas por operadores sin saldo de ETH/POL hacia XetcoreOptimisticOracle mediante POST /relay.",
    body: [
      "El operador o dispositivo genera un claimHash de 32 bytes que coincide con el conditionHash configurado en el tramo del Fincoterm (por ejemplo ethers.id('ShipmentDelivered')).",
      "Luego firma los bytes del hash con su clave privada en ubicated-wallet y envía la firma al Relayer. El contrato recupera criptográficamente al firmante original como asserter real mientras el Relayer paga gas y bono."
    ],
    code: `import { ethers } from "ethers";

// 1. El operador logístico firma sin necesitar ETH ni POL
const claimHash = ethers.id("ShipmentDelivered");
const signature = await operatorWallet.signMessage(ethers.getBytes(claimHash));
const trancheZero = ethers.AbiCoder.defaultAbiCoder().encode(["uint256"], [0]);

// 2. El Relayer enruta automáticamente según el gremio y patrocina el gas
const res = await fetch("http://localhost:3005/relay", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "xetcore-dev-key"
  },
  body: JSON.stringify({
    claimHash,
    identifier: "FOOD_DRY",
    callbackTarget: fincotermCloneAddress,
    extraData: trancheZero,
    signature
  })
});
const { txHash, network, sponsoredBy } = await res.json();`,
  },
  {
    path: "/docs/tutoriales/usar-theta-lang",
    section: "Tutoriales",
    title: "Usar θ̂Lang y void_logic para reglas Fincoterm verificables",
    summary: "Define condiciones deterministas de temperatura, humedad y aduanas evaluadas en Rust/WASM antes de emitir una firma al oráculo.",
    body: [
      "θ̂Lang junto con los crates tiny_transformer / void_logic permite validar datos de sensores y documentos logísticos de manera 100% determinista en el navegador o en el borde.",
      "Si falta un campo crítico (por ejemplo puerto de destino o lectura térmica fuera de rango), el motor epistémico devuelve acción ASK o bloquea el COMMIT antes de tocar la blockchain."
    ],
    code: `rule cold_chain_vaccine {
  require sensor.temp_c >= 2.0 && sensor.temp_c <= 8.0;
  require customs.clearance == "APPROVED";
  on_pass -> sign_and_relay(tranche: 1, claim: "ColdChainVerified");
  on_fail -> trigger_alert(severity: "CRITICAL");
}`,
  },
  {
    path: "/docs/tutoriales/implementar-atp-terminal",
    section: "Tutoriales",
    title: "Implementar ATP Terminal en operaciones portuarias",
    summary: "Conecta lectores de contenedores, básculas y terminales de inspección en campo con cola offline y sincronización automática.",
    body: [
      "En puertos y cruces fronterizos con conectividad intermitente, ATP Terminal almacena localmente las evidencias firmadas con sello temporal criptográfico.",
      "Al detectar red, sincroniza el lote completo contra el Relayer Dual-Network o contra BatchBucket.sol para liquidar múltiples guías en una sola publicación."
    ],
    code: `# Inicializar terminal para gremio de perecederos
atp-terminal init --guild PERISHABLES --relayer http://localhost:3005

# Firmar e inyectar hito de cruce fronterizo
atp-terminal attest --contract 0x5383...4EEA --tranche 0 --claim "PreCoolingOK"`,
  },
  {
    path: "/docs/api/rest",
    section: "API",
    title: "API REST v2 & Endpoints del Relayer",
    summary: "Referencia completa de endpoints HTTP para estado Dual-L3, catálogo FincotermFactory, meta-transacciones, mercado de tokens, portafolio y DAO.",
    body: [
      "Todos los endpoints de lectura devuelven JSON estándar directamente sobre https://www.xetcore.com/api/* en funciones serverless de producción (Polygon Amoy Testnet).",
      "El endpoint transaccional POST /relay requiere la cabecera x-api-key y aplica rate-limiting para proteger los fondos operativos del patrocinador."
    ],
    code: `GET  /health                           # Estado de nodos Arbitrum/Polygon y mapa de 16 gremios
GET  /api/templates                    # Catálogo on-chain de plantillas FincotermFactory y conteo de reuso
POST /api/fincoterms/create-or-reuse   # Crea plantilla si no existe o reutiliza clon EIP-1167
POST /relay                            # Patrocina meta-transacción firmada hacia XetcoreOptimisticOracle
GET  /api/tokens                       # Precios, volumen y suministro sincronizado on-chain
GET  /api/portfolio/:address           # Balances ERC-20/nativos e historial por wallet
GET  /api/blog/posts                   # Artículos técnicos y filtro por categoría
GET  /api/dao/proposals                # Métricas y propuestas XIP activas/cerradas
POST /api/dao/proposals/:id/vote       # Emisión de voto ponderado en XET
POST /api/support                      # Creación de ticket técnico`,
  },
  {
    path: "/docs/api/graphql",
    section: "API",
    title: "API GraphQL & Subgraph de Fincoterm",
    summary: "Consulta analítica de embarques, plantillas reutilizadas, hitos pagados y métricas ESG de carbono.",
    body: [
      "El Subgraph indexa los eventos FincotermInstanceDeployed, TemplateCreated, TemplateReused, TrancheReleased y AssertionMade para reportes ejecutivos y auditorías CBAM.",
      "Permite filtrar rápidamente todas las operaciones activas de un exportador, banco o agente forwarder."
    ],
    code: `query ShipmentsByTemplate($templateId: Bytes!) {
  fincotermInstances(where: { templateId: $templateId }, orderBy: createdAt, orderDirection: desc) {
    id
    ftid
    guildId
    incoterm
    seller
    buyer
    totalValue
    status
  }
}`,
  },
  {
    path: "/docs/api/websockets",
    section: "API",
    title: "WebSockets & Eventos On-Chain en Tiempo Real",
    summary: "Escucha eventos de creación/reutilización de contratos, aserciones del oráculo y liberación de pagos al instante.",
    body: [
      "Mediante ethers.js v6 puedes suscribirte directamente a los eventos de FincotermFactory, FincotermUniversalCloneable y XetcoreOptimisticOracle.",
      "Ideal para actualizar tableros ERP empresariales en cuanto un contenedor libera un tramo de pago."
    ],
    code: `factory.on("TemplateReused", (templateId, instance, usageCount) => {
  console.log(\`Formato \${templateId} reutilizado (#\${usageCount}) -> Clon: \${instance}\`);
});

fincotermClone.on("TrancheReleased", (ftid, trancheIdx, amount, seller) => {
  console.log(\`Pago liberado en \${ftid} [Tramo \${trancheIdx}]: \${amount} -> \${seller}\`);
});`,
  },
  {
    path: "/docs/api/sdks",
    section: "API",
    title: "SDKs Oficiales (ubicated-wallet & Rust WASM)",
    summary: "Incrusta la wallet Web3 multi-red y el validador determinista WASM en cualquier portal logístico o ERP.",
    body: [
      "ubicated-wallet compila un bundle UMD listo para navegador (dist/embedded.js) compatible con EIP-1193 (eth_chainId, wallet_switchEthereumChain, wallet_addEthereumChain y firmas sin custodia).",
      "Puedes probar su suite E2E directamente ejecutando npm test dentro de la carpeta ubicated-wallet."
    ],
    code: `import { UbicatedWallet } from "ubicated-wallet";

const wallet = new UbicatedWallet();
await wallet.provider.request({
  method: "wallet_switchEthereumChain",
  params: [{ chainId: "0x66eee" }] // Arbitrum Sepolia / Orbit
});`,
  },
  {
    path: "/docs/ejemplos",
    section: "Ejemplos",
    title: "Casos de Uso Industriales y Simulador Interactivo",
    summary: "Explora los 6 casos completos (Café, Cadena de Frío, Energía Solar, Vacunas, Minería y Electrónica) y pruébalos en vivo.",
    body: [
      "Hemos preparado una sección interactiva dedicada en /casos donde puedes revisar los hitos de pago, códigos HS, documentos exigidos y red Dual-L3 de 6 industrias reales.",
      "Desde esa misma vista puedes cargar cualquiera de los 6 casos en el Constructor FincotermFactory con un clic para crear o reutilizar su contrato inteligente en tiempo real, o abrir el Fincoterm Dashboard (/dashboard) para inspeccionar su matriz de riesgo y huella de carbono."
    ],
  },
  {
    path: "/docs/faq",
    section: "Guías",
    title: "Preguntas Frecuentes (FAQ Operativo y Técnico)",
    summary: "Respuestas claras sobre creación/reuso de contratos, pagos sin volatilidad, seguridad de llaves y operación sin gas.",
    body: [
      "¿Qué pasa si un formato comercial ya existe cuando creo un embarque? FincotermFactory lo detecta automáticamente por su templateId y despliega un clon EIP-1167 reutilizando la lógica maestra, ahorrando ~75% de gas.",
      "¿El exportador sufre volatilidad cripto? No. Los contratos comerciales utilizan USDC.e (dólar digital) como paymentToken, mientras XET opera en la capa de bonos del oráculo y gobernanza.",
      "¿Los choferes o agentes aduanales necesitan comprar ETH o POL? No. Firman mensajes con Ubicated Wallet y el Dual-Network Relayer patrocina el gas on-chain.",
      "¿Cómo se protege la tesorería de XET en producción? XetcoreGasToken separa desde el constructor la cuenta Treasury Admin en frío (única con MINTER_ROLE y DEFAULT_ADMIN_ROLE) de la wallet operativa del Relayer, y no incluye faucet público."
    ],
  },
];

export function DocsPage({ subPath }: { subPath?: string }) {
  const { t, lang } = useI18n();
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
    if (normalizedSub === "tutoriales") return DOC_ARTICLES[4];
    if (normalizedSub === "api") return DOC_ARTICLES[7];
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

  const tabLabels: Record<"Todo" | "Guías" | "Tutoriales" | "API" | "Ejemplos", string> = {
    Todo: t.docs.tabAll,
    Guías: t.docs.tabGuides,
    Tutoriales: t.docs.tabTutorials,
    API: t.docs.tabApi,
    Ejemplos: t.docs.tabExamples,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4 space-y-4">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <BookOpen className="w-4 h-4" />
              <span>{t.docs.title}</span>
            </div>
            {(["Guías", "Tutoriales", "API", "Ejemplos"] as const).map((sec) => (
              <div key={sec} className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-2">
                  {tabLabels[sec]}
                </p>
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

          {/* Direct shortcut to Interactive Use Cases & Live Builder */}
          <Link
            to="/casos"
            className="block rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-1.5 hover:bg-emerald-500/15 transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <Cpu className="w-4 h-4" />
              <span>{lang === "zh" ? "交互式构建器与案例" : lang === "en" ? "Live Builder & Use Cases" : "Constructor en Vivo y Casos"}</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {lang === "zh"
                ? "在线测试 FincotermFactory 自动创建或复用模板。"
                : lang === "en"
                ? "Test FincotermFactory auto-create & reuse with 6 industry templates."
                : "Prueba cómo crear o reutilizar contratos Fincoterm en tiempo real."}
            </p>
          </Link>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {activeArticle ? activeArticle.title : t.docs.title}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                {activeArticle ? activeArticle.summary : t.docs.subtitle}
              </p>
            </div>

            <div className="relative w-full sm:w-72 shrink-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (activeArticle) navigate("/docs");
                }}
                placeholder={t.docs.searchPlaceholder}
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-secondary text-xs font-medium">
                    {tabLabels[activeArticle.section]}
                  </span>
                  {activeArticle.path === "/docs/ejemplos" && (
                    <Link
                      to="/casos"
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-primary text-primary-foreground text-xs font-medium"
                    >
                      <Cpu className="w-3.5 h-3.5" />
                      Abrir Constructor y Casos (/casos)
                    </Link>
                  )}
                </div>

                {activeArticle.body.map((paragraph, i) => (
                  <p key={i} className="text-sm sm:text-base leading-relaxed text-foreground/90">
                    {paragraph}
                  </p>
                ))}

                {activeArticle.steps && (
                  <div className="rounded-lg border border-border bg-secondary/30 p-4 space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Paso a paso operativo
                    </p>
                    <ul className="space-y-2 text-sm">
                      {activeArticle.steps.map((st, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeArticle.table && (
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-xs">
                      <thead className="bg-secondary/60 border-b border-border text-left">
                        <tr>
                          {activeArticle.table.headers.map((h) => (
                            <th key={h} className="py-2.5 px-3 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {activeArticle.table.rows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-secondary/30">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className={`py-2.5 px-3 ${cIdx === 0 ? "font-mono font-semibold" : ""}`}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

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
                    <span>
                      {t.docs.prev}: {prevArticle.title}
                    </span>
                  </Link>
                ) : (
                  <Link
                    to="/docs"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-sm"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{t.docs.index}</span>
                  </Link>
                )}
                {nextArticle && (
                  <Link
                    to={nextArticle.path}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-sm"
                  >
                    <span>
                      {t.docs.next}: {nextArticle.title}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <DeveloperHub />

              <div className="space-y-4 pt-2 border-t border-border">
                <div className="flex flex-wrap gap-2">
                  {(["Todo", "Guías", "Tutoriales", "API", "Ejemplos"] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTab(item)}
                      className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                        tab === item
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border bg-card hover:bg-secondary"
                      }`}
                    >
                      {tabLabels[item]}
                    </button>
                  ))}
                </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((article) => (
                  <Link
                    key={article.path}
                    to={article.path}
                    className="rounded-xl border border-border bg-card p-5 space-y-2.5 hover:border-foreground/30 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="px-2 py-0.5 rounded bg-secondary font-medium">{tabLabels[article.section]}</span>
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
              </div>
            </div>
          )}

          {/* Support CTA */}
          <div className="rounded-xl border border-border bg-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <HelpCircle className="w-5 h-5 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-sm">{t.docs.helpTitle}</h3>
                <p className="text-xs text-muted-foreground">{t.docs.helpDesc}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link to="/casos" className="h-9 px-3.5 inline-flex items-center rounded-lg border border-border hover:bg-secondary text-xs font-medium">
                {lang === "zh" ? "实操案例" : lang === "en" ? "Use Cases" : "Casos y Uso"}
              </Link>
              <Link to="/soporte" className="h-9 px-3.5 inline-flex items-center rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90">
                {t.docs.supportBtn}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
