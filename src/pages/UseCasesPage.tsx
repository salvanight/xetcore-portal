import { useEffect, useState } from "react";
import {
  Layers,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  RefreshCw,
  FileCode2,
  Ship,
  Building2,
  UserCheck,
  Zap,
  BookOpen,
  LayoutDashboard,
} from "lucide-react";
import { Link } from "../lib/router";
import { api, type CreateOrReuseResponse, type FincotermTemplateItem } from "../lib/api";
import { useI18n } from "../lib/i18n";

const ARBITRUM_GUILDS = new Set([
  "BULK_ENERGY",
  "MINING",
  "INSURANCE",
  "PHARMA",
  "AEROSPACE",
  "AUTOMOTIVE",
  "LOGISTICS",
]);

interface IndustryCase {
  id: string;
  guildId: string;
  incoterm: string;
  currency: string;
  tranchePcts: number[];
  defaultValue: string;
  origin: string;
  dest: string;
  hsCode: string;
  title: { es: string; en: string; zh: string };
  summary: { es: string; en: string; zh: string };
  milestones: { es: string[]; en: string[]; zh: string[] };
  docsRequired: string[];
  oracleRule: string;
}

const INDUSTRY_CASES: IndustryCase[] = [
  {
    id: "coffee-agro",
    guildId: "FOOD_DRY",
    incoterm: "CIP",
    currency: "USDC.e",
    tranchePcts: [30, 50, 20],
    defaultValue: "45000",
    origin: "CO (Buenaventura)",
    dest: "US (Los Angeles)",
    hsCode: "0901.11",
    title: {
      es: "Agro-Exportación: Café Especial Colombiano",
      en: "Agro-Export: Specialty Colombian Coffee",
      zh: "农产品出口：哥伦比亚精品咖啡",
    },
    summary: {
      es: "Liquidación en 3 tramos sin volatilidad (USDC.e) con verificación de humedad, embarque eBOL y liberación final en destino.",
      en: "3-tranche volatility-free settlement (USDC.e) with moisture QC, eBOL shipment proof, and destination release.",
      zh: "采用 USDC.e 无波动三阶段结算，结合湿度质检、电子提单（eBOL）装运验证与目的港放款。",
    },
    milestones: {
      es: ["30% · Inspección de calidad en trilladora (humedad ≤ 12%)", "50% · Emisión de Bill of Lading (eBOL) en puerto COBUN", "20% · Recepción conforme en puerto USLAX (10% garantía H7 30d)"],
      en: ["30% · Mill quality inspection (moisture ≤ 12%)", "50% · eBOL issuance at COBUN port", "20% · Accepted delivery at USLAX (10% 30-day H7 warranty)"],
      zh: ["30% · 加工厂质检通过（含水率 ≤ 12%）", "50% · 布埃纳文图拉港签发电子提单", "20% · 洛杉矶港验收（保留 10% 30 天质保金）"],
    },
    docsRequired: ["INVOICE", "CERTIFICATE_ORIGIN (FNC)", "BILL_OF_LADING", "QUALITY_REPORT"],
    oracleRule: "Polygon PoS / ZK · Fast Path 12h · Bono 75 XET",
  },
  {
    id: "cold-chain-mango",
    guildId: "PERISHABLES",
    incoterm: "DAP",
    currency: "USDC.e",
    tranchePcts: [40, 60],
    defaultValue: "28000",
    origin: "CO / MX",
    dest: "US / CA",
    hsCode: "0804.50",
    title: {
      es: "Cadena de Frío: Mango y Aguacate de Exportación",
      en: "Cold Chain: Fresh Mango & Avocado Export",
      zh: "冷链物流：新鲜芒果与牛油果出口",
    },
    summary: {
      es: "Telemetría IoT firmada con θ̂Lang + ATP Terminal validando temperatura continua (7°C–12°C) sin que el transportista pague gas.",
      en: "IoT telemetry signed via θ̂Lang + ATP Terminal validating continuous 7°C–12°C cold chain with zero gas paid by drivers.",
      zh: "通过 θ̂Lang 与 ATP 终端签名物联网温控数据（7°C–12°C），承运商零 Gas 费提交存证。",
    },
    milestones: {
      es: ["40% · Pre-enfriamiento + despacho fitosanitario aprobado", "60% · Cruce fronterizo sin ruptura térmica verificada por IoT"],
      en: ["40% · Pre-cooling + phytosanitary clearance", "60% · Border arrival with zero thermal breach verified by IoT"],
      zh: ["40% · 预冷处理与植物检疫放行", "60% · 物联网验证全程无断链抵达边境"],
    },
    docsRequired: ["INVOICE", "PACKING_LIST", "CUSTOMS_DECLARATION", "PROOF_OF_LIFE (IoT Log)"],
    oracleRule: "Polygon PoS / ZK · Fast Path 12h · Bono 50 USDC.e",
  },
  {
    id: "solar-energy",
    guildId: "BULK_ENERGY",
    incoterm: "CIP",
    currency: "USDC.e",
    tranchePcts: [25, 35, 40],
    defaultValue: "500000",
    origin: "CN (Shanghai)",
    dest: "CL (Atacama)",
    hsCode: "8541.43",
    title: {
      es: "Energía Renovable: Procura de Paneles Solares 100MW",
      en: "Clean Energy: 100MW Utility Solar Panel Procurement",
      zh: "清洁能源：100MW 光伏组件跨国采购",
    },
    summary: {
      es: "Contratos de alto valor enrutados a Arbitrum Orbit/One con pruebas de fraude, auditoría de fábrica por lotes y garantía bancaria.",
      en: "High-value contracts routed to Arbitrum Orbit/One with fraud proofs, phased factory QC audits, and ECA guarantee.",
      zh: "高价值合同自动路由至 Arbitrum Orbit/One，具备欺诈证明、分批工厂质检与出口信贷担保。",
    },
    milestones: {
      es: ["25% · Auditoría electroluminiscencia Lote 1 (30% producción)", "35% · Embarque marítimo + póliza asegurada", "40% · Descarga e inspección en planta solar Atacama"],
      en: ["25% · Batch 1 electroluminescence factory QC", "35% · Ocean vessel loading + insured eBOL", "40% · Site delivery & inspection at Atacama"],
      zh: ["25% · 第一批组件电致发光（EL）出厂质检", "35% · 海运装船及保险单核验", "40% · 阿塔卡马电站现场交付验收"],
    },
    docsRequired: ["INVOICE", "QUALITY_REPORT (PVTech)", "BILL_OF_LADING", "AI_ANALYSIS"],
    oracleRule: "Arbitrum Orbit / One · Pruebas de fraude · Bono 500 XET",
  },
  {
    id: "pharma-vaccines",
    guildId: "PHARMA",
    incoterm: "DDP",
    currency: "USDC.e",
    tranchePcts: [20, 40, 40],
    defaultValue: "180000",
    origin: "DE (Frankfurt)",
    dest: "BR (São Paulo)",
    hsCode: "3002.41",
    title: {
      es: "Salud y Farma: Suministro de Vacunas Termosensibles",
      en: "Healthcare & Pharma: Biologics & Vaccine Supply",
      zh: "医药健康：温敏疫苗跨国供应",
    },
    summary: {
      es: "Cumplimiento regulatorio estricto (2°C–8°C) con bloqueo automático de escrow en caso de alerta térmica o disputa regulatoria.",
      en: "Strict GDP regulatory compliance (2°C–8°C) with automatic escrow freeze on thermal excursion or regulatory dispute.",
      zh: "严格符合医药冷链规范（2°C–8°C），出现温度异常或监管争议时自动冻结托管资金。",
    },
    milestones: {
      es: ["20% · Liberación de lote GMP en laboratorio origen", "40% · Flete aéreo refrigerado y despacho ANVISA", "40% · Entrega DDP en centro de distribución hospitalario"],
      en: ["20% · GMP batch release at origin lab", "40% · Refrigerated air freight & customs clearance", "40% · DDP delivery at hospital distribution hub"],
      zh: ["20% · 原产实验室 GMP 批签发", "40% · 冷藏空运及海关清关", "40% · 医院配送中心完税后交货（DDP）"],
    },
    docsRequired: ["CERTIFICATE_ORIGIN (GMP)", "CUSTOMS_DECLARATION", "QUALITY_REPORT", "PROOF_OF_LIFE"],
    oracleRule: "Arbitrum Orbit / One · Alta seguridad · Bono 300 XET",
  },
  {
    id: "ethical-mining",
    guildId: "MINING",
    incoterm: "FOB",
    currency: "USDC.e",
    tranchePcts: [30, 70],
    defaultValue: "320000",
    origin: "PE (Callao)",
    dest: "KR (Busan)",
    hsCode: "2605.00",
    title: {
      es: "Minería Responsable: Minerales Críticos con Huella CBAM/ESG",
      en: "Ethical Mining: Critical Minerals with CBAM/ESG Proof",
      zh: "绿色矿业：附带 CBAM/ESG 碳溯源的关键矿产",
    },
    summary: {
      es: "Vincula el pago FOB con certificados de origen ético, ensayo metalúrgico y reporte verificable de emisiones CO₂e.",
      en: "Links FOB settlement to ethical origin attestation, metallurgical assay, and verifiable CO₂e emissions report.",
      zh: "将 FOB 货款结算与道德产地证明、冶金化验单及可验证碳排放报告直接挂钩。",
    },
    milestones: {
      es: ["30% · Ensayo químico SGS + certificado ESG en mina", "70% · Carga estibada a bordo (FOB Callao) + eBOL"],
      en: ["30% · SGS chemical assay + mine ESG certificate", "70% · Cargo loaded on board (FOB Callao) + eBOL"],
      zh: ["30% · SGS 化学化验与矿山 ESG 认证", "70% · 卡亚俄港装船（FOB）并签发电子提单"],
    },
    docsRequired: ["QUALITY_REPORT (SGS)", "CERTIFICATE_ORIGIN", "BILL_OF_LADING", "AI_ANALYSIS (ESG)"],
    oracleRule: "Arbitrum Orbit / One · Bono 500 XET · Ventana disputaextendida",
  },
  {
    id: "electronics-oem",
    guildId: "ELECTRONICS",
    incoterm: "FCA",
    currency: "USDC.e",
    tranchePcts: [50, 50],
    defaultValue: "65000",
    origin: "TW (Kaohsiung)",
    dest: "MX (Manzanillo)",
    hsCode: "8542.31",
    title: {
      es: "Electrónica y Semiconductores: Componentes OEM Just-in-Time",
      en: "Electronics & Semiconductors: Just-in-Time OEM Components",
      zh: "电子与半导体：OEM 准时制零部件进口",
    },
    summary: {
      es: "Liquidación rápida en Polygon con validación de números de serie anti-falsificación y acuse del agente forwarder on-chain.",
      en: "Fast Polygon settlement with anti-counterfeit serial hash verification and on-chain forwarder acknowledgment.",
      zh: "基于 Polygon 的快速结算，包含防伪序列号哈希核验与货运代理链上确认。",
    },
    milestones: {
      es: ["50% · Entrega al forwarder (FCA) + acuse de Shipping Instruction", "50% · Arribo y verificación de lote en planta ensambladora"],
      en: ["50% · Handover to forwarder (FCA) + SI acknowledgment", "50% · Arrival & batch verification at assembly plant"],
      zh: ["50% · 交付货代（FCA）并链上确认装运指令", "50% · 抵达组装厂完成批次核验"],
    },
    docsRequired: ["INVOICE", "PACKING_LIST", "BILL_OF_LADING", "PHOTO"],
    oracleRule: "Polygon PoS / ZK · Fast Path 12h · Bono 100 XET",
  },
];

const TRANCHE_PRESETS: { label: string; value: number[] }[] = [
  { label: "1 Tramo (100%)", value: [100] },
  { label: "2 Tramos (40% / 60%)", value: [40, 60] },
  { label: "2 Tramos (30% / 70%)", value: [30, 70] },
  { label: "2 Tramos (50% / 50%)", value: [50, 50] },
  { label: "3 Tramos (30% / 50% / 20%)", value: [30, 50, 20] },
  { label: "3 Tramos (25% / 35% / 40%)", value: [25, 35, 40] },
  { label: "3 Tramos (20% / 40% / 40%)", value: [20, 40, 40] },
  { label: "4 Tramos (25% / 25% / 25% / 25%)", value: [25, 25, 25, 25] },
];

export function UseCasesPage() {
  const { lang } = useI18n();

  const [guildId, setGuildId] = useState("FOOD_DRY");
  const [incoterm, setIncoterm] = useState("CIP");
  const [currency, setCurrency] = useState("USDC.e");
  const [trancheIdx, setTrancheIdx] = useState(4); // [30, 50, 20]
  const [totalValue, setTotalValue] = useState("45000");

  const [catalog, setCatalog] = useState<FincotermTemplateItem[]>([]);
  const [factoryAddress, setFactoryAddress] = useState<string | null>(null);
  const [totalDeployments, setTotalDeployments] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<CreateOrReuseResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadCatalog = () => {
    api
      .getTemplates()
      .then((res) => {
        setCatalog(res.templates);
        setFactoryAddress(res.factoryAddress);
        setTotalDeployments(res.totalDeployments);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const selectedTranches = TRANCHE_PRESETS[trancheIdx]?.value || [100];
  const targetNetwork = ARBITRUM_GUILDS.has(guildId)
    ? "Arbitrum Orbit / One (Fraud Proofs · Alto Valor)"
    : "Polygon PoS / ZK Stack (2–5s Finality · Alta Frecuencia)";

  const matchingExisting = catalog.find(
    (t) =>
      t.guildId === guildId &&
      t.incoterm === incoterm &&
      t.currency === currency &&
      t.tranchePcts.join(",") === selectedTranches.join(",")
  );

  const handleBuildOrReuse = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await api.createOrReuseFincoterm({
        guildId,
        incoterm,
        currency,
        tranchePcts: selectedTranches,
        totalValue,
      });
      setLastResult(res);
      loadCatalog();
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const applyCaseToBuilder = (c: IndustryCase) => {
    setGuildId(c.guildId);
    setIncoterm(c.incoterm);
    setCurrency(c.currency);
    const idx = TRANCHE_PRESETS.findIndex((p) => p.value.join(",") === c.tranchePcts.join(","));
    if (idx >= 0) setTrancheIdx(idx);
    setTotalValue(c.defaultValue);
    document.getElementById("fincoterm-live-builder")?.scrollIntoView({ behavior: "smooth" });
  };

  const copy = {
    es: {
      badge: "Guía Práctica + Constructor On-Chain EIP-1167",
      title: "Cómo Utilizar XETCore y Casos de Uso Reales",
      sub: "Aprende el flujo operativo completo paso a paso para cada participante y prueba en vivo el constructor inteligente FincotermFactory (si el formato no existe lo crea; si ya existe lo reutiliza ahorrando ~75% de gas).",
      howTitle: "1. ¿Cómo se utiliza la plataforma? (Flujo en 4 Pasos)",
      steps: [
        {
          role: "Paso 1 · Exportador / Plataforma Ubicated",
          title: "Crear o Reutilizar Formato Fincoterm",
          desc: "Elige gremio, Incoterm, moneda (USDC.e) y calendario de tramos. FincotermFactory calcula el templateId: si es nuevo lo registra en el catálogo; si ya existe despliega un clon EIP-1167 de 45 bytes.",
        },
        {
          role: "Paso 2 · Importador / Banco Financiador",
          title: "Aprobar Escrow y Recibir Shipping Instruction",
          desc: "El contrato emite automáticamente la Shipping Instruction on-chain para el agente de carga (forwarder). El comprador aprueba el saldo en USDC.e sin volatilidad cambiaria.",
        },
        {
          role: "Paso 3 · Transportista / Aduana / IoT (Sin Gas)",
          title: "Firmar Evidencias con Ubicated Wallet + Relayer",
          desc: "En cada hito (inspección, embarque eBOL, entrega), el operador firma con EIP-712 desde Ubicated Wallet o ATP Terminal sin tener ETH/POL. El Relayer paga el gas y deposita el bono XET en el Oráculo.",
        },
        {
          role: "Paso 4 · Oráculo Optimista + Liquidación H7",
          title: "Liberación Automática 90% + 10% Garantía",
          desc: "Verificada la condición sin disputas, el Oráculo libera al instante el 90% del tramo al vendedor y retiene 10% durante 30 días contra vicios ocultos (liberación anticipada opcional por el comprador).",
        },
      ],
      builderTitle: "2. Constructor Inteligente FincotermFactory (Prueba en Vivo)",
      builderSub:
        "Configura cualquier formato comercial. Observa en tiempo real si la Factory detecta una plantilla existente en el catálogo o si creará una nueva.",
      detectedReuse: "Formato detectado en catálogo → Se REUTILIZARÁ vía clon EIP-1167 (~75% ahorro de gas)",
      detectedNew: "Formato inédito → Se CREARÁ y registrará como nueva plantilla estándar en el catálogo",
      btnRun: "Ejecutar: Crear o Reutilizar Contrato",
      btnRunning: "Procesando en FincotermFactory...",
      catalogTitle: "Catálogo On-Chain de Formatos Registrados",
      casesTitle: "3. Casos Industriales Listos para Operar",
      casesSub: "Haz clic en «Cargar en el Constructor» en cualquier caso para probar su creación o reutilización on-chain.",
      loadBtn: "Cargar en el Constructor",
      dashBtn: "Ver Dashboard ESG",
    },
    en: {
      badge: "Practical Guide + Live EIP-1167 On-Chain Builder",
      title: "How to Use XETCore & Real-World Industry Cases",
      sub: "Follow the complete 4-step operational workflow by participant role and test the live FincotermFactory smart builder (creates missing formats automatically; reuses existing ones with ~75% gas savings).",
      howTitle: "1. How to Use the Platform (4-Step Operational Flow)",
      steps: [
        {
          role: "Step 1 · Exporter / Ubicated SaaS",
          title: "Create or Reuse Fincoterm Format",
          desc: "Select guild, Incoterm, settlement currency (USDC.e), and payment tranches. FincotermFactory computes templateId: if new, it registers it on-chain; if existing, it clones it via 45-byte EIP-1167 proxy.",
        },
        {
          role: "Step 2 · Buyer / Financing Bank",
          title: "Approve Escrow & Auto-Issue Shipping Instruction",
          desc: "The contract automatically emits an on-chain Shipping Instruction for the freight forwarder. The buyer approves stable USDC.e settlement with zero crypto volatility.",
        },
        {
          role: "Step 3 · Carrier / Customs / IoT (Gasless)",
          title: "Sign Milestones via Ubicated Wallet + Relayer",
          desc: "At each milestone (QC, eBOL loading, delivery), operators sign EIP-712 attestations without holding ETH/POL. The Relayer sponsors gas and posts the XET bond to the Optimistic Oracle.",
        },
        {
          role: "Step 4 · Optimistic Oracle + H7 Warranty",
          title: "Automatic 90% Payout + 10% Warranty Hold",
          desc: "Once the challenge window passes undisputed, the Oracle releases 90% of the tranche immediately to the seller and holds 10% for 30 days against hidden defects.",
        },
      ],
      builderTitle: "2. FincotermFactory Smart Builder (Live Interactive Test)",
      builderSub:
        "Configure any trade structure below. Watch in real time whether the Factory finds a matching template to reuse or creates a brand-new template.",
      detectedReuse: "Matching template found → Will REUSE via EIP-1167 Clone (~75% gas saved)",
      detectedNew: "Unseen format → Will CREATE & register as a new reusable template on-chain",
      btnRun: "Execute: Create or Reuse Contract",
      btnRunning: "Executing on FincotermFactory...",
      catalogTitle: "On-Chain Registered Format Catalog",
      casesTitle: "3. Production-Ready Industry Use Cases",
      casesSub: "Click 'Load into Builder' on any industry case to test creating or reusing its contract format.",
      loadBtn: "Load into Builder",
      dashBtn: "View ESG Dashboard",
    },
    zh: {
      badge: "操作指南 + EIP-1167 链上智能构建器",
      title: "如何使用 XETCore 与真实行业案例",
      sub: "按参与角色了解完整的四步操作流程，并在线测试 FincotermFactory 智能合约构建器（格式不存在时自动创建并注册；已存在时自动复用，节省约 75% Gas）。",
      howTitle: "1. 平台使用流程（四步闭环）",
      steps: [
        {
          role: "第一步 · 出口商 / Ubicated 平台",
          title: "创建或复用 Fincoterm 合同格式",
          desc: "选择行业、贸易术语（Incoterm）、结算货币（USDC.e）及分期比例。FincotermFactory 自动计算结构哈希 templateId：新格式自动注册入库，已有格式通过 45 字节 EIP-1167 克隆秒级复用。",
        },
        {
          role: "第二步 · 进口商 / 融资银行",
          title: "授权稳定币托管并自动签发装运指令",
          desc: "合约部署即自动向货运代理发出链上装运指令（Shipping Instruction），买方使用 USDC.e 稳定币结算，无汇率波动风险。",
        },
        {
          role: "第三步 · 承运商 / 海关 / 物联网（免 Gas）",
          title: "通过 Ubicated 钱包与中继器签名存证",
          desc: "在质检、装船、交付等节点，现场操作员无需持有 ETH/POL，直接用 EIP-712 签名，中继器代付 Gas 并向乐观预言机提交 XET 保证金。",
        },
        {
          role: "第四步 · 乐观预言机与 H7 质保结算",
          title: "自动释放 90% 货款 + 10% 质保金",
          desc: "挑战期无争议通过后，预言机自动回调向卖方支付该阶段 90% 款项，并保留 10% 作为 30 天隐蔽瑕疵质保金。",
        },
      ],
      builderTitle: "2. FincotermFactory 智能构建器（在线实测）",
      builderSub: "配置任意贸易合同结构，实时查看工厂合约是自动复用已有模板还是创建新模板。",
      detectedReuse: "检测到已有模板 → 将通过 EIP-1167 克隆自动复用（节省约 75% Gas）",
      detectedNew: "全新合同格式 → 将自动创建并注册为链上标准模板",
      btnRun: "立即执行：创建或复用合约",
      btnRunning: "正在调用 FincotermFactory...",
      catalogTitle: "链上已注册标准模板目录",
      casesTitle: "3. 六大行业落地案例",
      casesSub: "点击任意案例中的“载入构建器”即可在线测试该行业格式的创建与复用。",
      loadBtn: "载入构建器",
      dashBtn: "查看 ESG 仪表板",
    },
  }[lang];

  const stepIcons = [FileCode2, Building2, Ship, UserCheck];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Flagship Real-World Case Study: Ubicated.com × XEtcore */}
      <section className="rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-500/10 via-card to-card p-6 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-500">
            <Sparkles className="w-3.5 h-3.5" />
            CASO DE ÉXITO EN PRODUCCIÓN · REAL-WORLD WEB3
          </span>
          <a
            href="https://ubicated.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-500 hover:underline"
          >
            ubicated.com · safeinver.com · wrapspv.com
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="space-y-3 max-w-4xl">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
            Cómo Ubicated.com lleva la Blockchain y los Smart Contracts al Mundo Real con XEtcore
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            <strong>Ubicated™</strong> es el despliegue insignia de la arquitectura híbrida Web2 +
            Web3 de <strong>XEtcore</strong>. Empresas exportadoras, agentes logísticos, brokers OTC
            y estructuradores de capital operan con la velocidad de un SaaS moderno (sin comprar gas
            ni lidiar con llaves privadas), mientras XEtcore respalda cada hito crítico con pruebas
            criptográficas verificables on-chain.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-border bg-card/90 p-5 space-y-2">
            <p className="font-mono text-[11px] uppercase text-emerald-500">1. Ubicated™ Core &amp; Logistics</p>
            <h3 className="font-semibold text-sm">Trazabilidad + Anclaje Merkle</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Envíos marítimos/aéreos, créditos operativos, CRM y lotes OTC de mercancías en tránsito
              se consolidan en raíces Merkle (<code className="text-foreground">UbicatedEcosystemAnchor</code>)
              con auditoría inmutable y cero exposición de PII.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card/90 p-5 space-y-2">
            <p className="font-mono text-[11px] uppercase text-emerald-500">2. SafeInver™ KYC/KYB &amp; ShockAbsorb™</p>
            <h3 className="font-semibold text-sm">Identidad Verificable On-Chain</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Certificados de cumplimiento corporativo, swaps Crossborder y coberturas modulares de
              riesgo se reflejan en <code className="text-foreground">SafeInverMirror</code>,
              permitiendo verificación instantánea por cualquier contraparte global.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card/90 p-5 space-y-2">
            <p className="font-mono text-[11px] uppercase text-emerald-500">3. WrapSPV™ &amp; Fincoterms™</p>
            <h3 className="font-semibold text-sm">Vehículos SPV y Liquidación por Tramos</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Estructuración de vehículos transnacionales (PE · MX · US), aprobación de tramos y
              reparto auditable de comisiones OTC en <code className="text-foreground">WrapSPVAndOTCMirror</code>{" "}
              con liquidación en stablecoins y bonos <code className="text-foreground">XET</code>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            to="/whitepaper"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <BookOpen className="w-4 h-4" />
            Leer Whitepaper Fincoterms™ &amp; XEtcore
          </Link>
          <a
            href="https://ubicated.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-medium hover:bg-secondary"
          >
            Explorar Ubicated.com
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="https://www.safeinver.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-medium hover:bg-secondary"
          >
            Explorar SafeInver.com
          </a>
          <a
            href="https://www.wrapspv.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-medium hover:bg-secondary"
          >
            Explorar WrapSPV.com
          </a>
        </div>
      </section>

      {/* Hero Header */}
      <section className="space-y-4 max-w-4xl">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-secondary/70 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
          {copy.badge}
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">{copy.title}</h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">{copy.sub}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="#fincoterm-live-builder"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
          >
            <Cpu className="w-4 h-4" />
            FincotermFactory Live Builder
          </a>
          <Link
            to="/docs"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium"
          >
            <BookOpen className="w-4 h-4" />
            {lang === "zh" ? "完整技术文档" : lang === "en" ? "Full Documentation" : "Documentación Completa"}
          </Link>
        </div>
      </section>

      {/* 1. 4-Step How To Use */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">{copy.howTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {copy.steps.map((st, idx) => {
            const Icon = stepIcons[idx];
            return (
              <div key={idx} className="rounded-xl border border-border bg-card p-5 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{st.role}</span>
                    <span className="w-8 h-8 rounded-lg bg-secondary inline-flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="font-bold text-base">{st.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{st.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Live FincotermFactory EIP-1167 Builder */}
      <section id="fincoterm-live-builder" className="space-y-6 scroll-mt-20">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">{copy.builderTitle}</h2>
          <p className="text-sm text-muted-foreground">{copy.builderSub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Builder Controls */}
          <div className="lg:col-span-7 rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Guild / Gremio Industrial
                </label>
                <select
                  value={guildId}
                  onChange={(e) => setGuildId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm font-medium"
                >
                  <option value="FOOD_DRY">FOOD_DRY (Café, Granos, Cacao)</option>
                  <option value="PERISHABLES">PERISHABLES (Mango, Aguacate, Flores)</option>
                  <option value="BULK_ENERGY">BULK_ENERGY (Solar, LNG, Energía)</option>
                  <option value="PHARMA">PHARMA (Vacunas, Biológicos)</option>
                  <option value="MINING">MINING (Cobalto, Litio, Cobre)</option>
                  <option value="ELECTRONICS">ELECTRONICS (Semiconductores, OEM)</option>
                  <option value="SEAFOOD">SEAFOOD (Pesca Cadena de Frío)</option>
                  <option value="FREIGHT">FREIGHT (Carga General LTL/FTL)</option>
                  <option value="TEXTILES">TEXTILES (Moda y Manufactura)</option>
                  <option value="INSURANCE">INSURANCE (Pólizas de Carga)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Incoterm® 2020
                </label>
                <select
                  value={incoterm}
                  onChange={(e) => setIncoterm(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm font-medium"
                >
                  <option value="CIP">CIP — Carriage and Insurance Paid To</option>
                  <option value="DAP">DAP — Delivered at Place</option>
                  <option value="FOB">FOB — Free on Board</option>
                  <option value="FCA">FCA — Free Carrier</option>
                  <option value="DDP">DDP — Delivered Duty Paid</option>
                  <option value="CIF">CIF — Cost, Insurance and Freight</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Esquema de Tramos (Tranches)
                </label>
                <select
                  value={trancheIdx}
                  onChange={(e) => setTrancheIdx(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm font-medium"
                >
                  {TRANCHE_PRESETS.map((p, i) => (
                    <option key={p.label} value={i}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Moneda &amp; Monto Total
                </label>
                <div className="flex gap-2">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-28 h-10 px-2.5 rounded-lg border border-input bg-background text-sm font-medium"
                  >
                    <option value="USDC.e">USDC.e</option>
                    <option value="XET">XET</option>
                  </select>
                  <input
                    type="number"
                    min="100"
                    value={totalValue}
                    onChange={(e) => setTotalValue(e.target.value)}
                    className="flex-1 h-10 px-3 rounded-lg border border-input bg-background text-sm font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Live Pre-check Indicator */}
            <div className="rounded-lg border border-border bg-secondary/40 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Enrutamiento Dual-L3 automático:</span>
                <span className="font-semibold">{targetNetwork}</span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                {matchingExisting ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">
                      {copy.detectedReuse} (usado {matchingExisting.usageCount}x)
                    </span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="font-medium text-amber-600 dark:text-amber-400">{copy.detectedNew}</span>
                  </>
                )}
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleBuildOrReuse}
              className="w-full h-11 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 inline-flex items-center justify-center gap-2"
            >
              <Layers className="w-4 h-4" />
              {submitting ? copy.btnRunning : copy.btnRun}
            </button>

            {lastResult && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-sm">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {lastResult.wasNewTemplate
                      ? "✨ NUEVA PLANTILLA CREADA Y REGISTRADA"
                      : "♻️ PLANTILLA EXISTENTE REUTILIZADA (CLON EIP-1167)"}
                  </span>
                  <span className="font-mono">{lastResult.gasUsed.toLocaleString()} gas</span>
                </div>
                <div className="font-mono space-y-1 text-[11px] opacity-90 break-all">
                  <div>Instance (Clon): {lastResult.instance}</div>
                  <div>Template ID: {lastResult.templateId}</div>
                  <div>Tx Hash: {lastResult.txHash}</div>
                </div>
              </div>
            )}
          </div>

          {/* Live On-Chain Catalog */}
          <div className="lg:col-span-5 rounded-xl border border-border bg-card p-6 space-y-4 flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">{copy.catalogTitle}</h3>
                <p className="text-xs text-muted-foreground font-mono">
                  {factoryAddress
                    ? `Factory: ${factoryAddress.slice(0, 8)}...${factoryAddress.slice(-6)} · ${totalDeployments} instancias`
                    : "FincotermFactory EIP-1167"}
                </p>
              </div>
              <button
                type="button"
                onClick={loadCatalog}
                className="p-2 rounded-md border border-border hover:bg-secondary"
                title="Refresh"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1 flex-1">
              {catalog.map((tpl) => (
                <div
                  key={tpl.templateId}
                  onClick={() => {
                    setGuildId(tpl.guildId);
                    setIncoterm(tpl.incoterm);
                    setCurrency(tpl.currency);
                    const idx = TRANCHE_PRESETS.findIndex((p) => p.value.join(",") === tpl.tranchePcts.join(","));
                    if (idx >= 0) setTrancheIdx(idx);
                  }}
                  className="cursor-pointer rounded-lg border border-border bg-background hover:bg-secondary/50 p-3 space-y-1.5 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">
                      {tpl.guildId} · {tpl.incoterm} · {tpl.currency}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-secondary font-mono text-[11px] font-semibold">
                      {tpl.usageCount}x {lang === "zh" ? "复用" : lang === "en" ? "uses" : "usos"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Tramos: [{tpl.tranchePcts.join("% / ")}%]</span>
                    <span className="font-mono">{tpl.templateId.slice(0, 10)}...</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. 6 Industry Use Cases */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">{copy.casesTitle}</h2>
          <p className="text-sm text-muted-foreground">{copy.casesSub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {INDUSTRY_CASES.map((c) => (
            <div key={c.id} className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary font-semibold">
                    {c.guildId} · {c.incoterm} · HS {c.hsCode}
                  </span>
                  <span className="text-muted-foreground font-mono">
                    {c.origin} → {c.dest}
                  </span>
                </div>

                <h3 className="text-lg font-bold">{c.title[lang]}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{c.summary[lang]}</p>

                <div className="space-y-1.5 pt-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {lang === "zh" ? "付款里程碑 (Tranches)" : lang === "en" ? "Payment Milestones" : "Hitos de Pago (Tranches)"}
                  </p>
                  <ul className="space-y-1 text-xs">
                    {c.milestones[lang].map((m, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {c.docsRequired.map((d) => (
                    <span key={d} className="text-[11px] font-mono px-2 py-0.5 rounded border border-border bg-secondary/40">
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-muted-foreground">{c.oracleRule}</span>
                <div className="flex items-center gap-2">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1 h-8 px-3 rounded-md border border-border hover:bg-secondary text-xs font-medium"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    {copy.dashBtn}
                  </Link>
                  <button
                    type="button"
                    onClick={() => applyCaseToBuilder(c)}
                    className="inline-flex items-center gap-1 h-8 px-3 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:opacity-90"
                  >
                    <span>{copy.loadBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
