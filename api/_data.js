export const BLOG_POSTS = [
  {
    id: "post-dual-l3-architecture",
    slug: "arquitectura-dual-l3-fincoterms",
    title: "Arquitectura Dual-L3 en XETCore: Arbitrum Orbit + ZK Stack para Fincoterms",
    excerpt: "Cómo enrutamos contratos de comercio internacional entre finalidad optimista de bajo costo y pruebas de validez ZK en minutos.",
    content: [
      "XETCore implementa una infraestructura Dual-L3 diseñada específicamente para finanzas del comercio internacional (Fincoterms). Cada gremio logístico se enruta automáticamente según su perfil de riesgo y frecuencia operativa.",
      "Los sectores de alto valor como Energía, Minería, Seguros y Farmacéutica operan sobre Arbitrum Orbit (L3 Optimista) con garantías de disponibilidad de datos en Ethereum y pruebas de fraude.",
      "Por su parte, los sectores de alta frecuencia y cadena de frío como Perecederos, Alimentos Secos y Electrónica liquidan en Polygon / ZK Stack con finalidad determinista en segundos y costos de transacción mínimos."
    ],
    category: "Tecnología",
    author: "Equipo Core XETCore",
    publishedAt: "2026-05-18",
    readTime: "6 min",
    views: 1842,
    featured: true,
    tags: ["Dual-L3", "Fincoterms", "Arbitrum Orbit", "ZK Stack"]
  },
  {
    id: "post-xet-a1-theta-lang",
    slug: "introduccion-xet-a1-theta-lang",
    title: "Integrando XET-A1 y θ̂Lang con el Oráculo Optimista de XETCore",
    excerpt: "Guía práctica para validar aserciones criptográficas y telemetría IoT con nuestro runtime determinista y firmas EIP-712.",
    content: [
      "El módulo XET-A1 junto con θ̂Lang permite modelar reglas de verificación logística y cómputo verificable sin sacrificar trazabilidad on-chain.",
      "Cuando un sensor IoT o agente aduanero emite una evidencia, el relayer de XETCore patrocina la meta-transacción firmada vía EIP-712 contra XetcoreOptimisticOracle.",
      "En este artículo revisamos el flujo completo desde la firma en ubicated-wallet hasta la confirmación en bloque y el callback hacia FincotermUniversal."
    ],
    category: "Tutorial",
    author: "Laboratorio XET-A1",
    publishedAt: "2026-05-12",
    readTime: "8 min",
    views: 1420,
    featured: true,
    tags: ["XET-A1", "θ̂Lang", "EIP-712", "Oracle"]
  },
  {
    id: "post-atp-terminal-relayer",
    slug: "atp-terminal-meta-transacciones",
    title: "ATP Terminal y Meta-Transacciones sin Gas para Operadores Logísticos",
    excerpt: "Eliminando la fricción de gas en operaciones portuarias mediante el Relayer Dual-Network y patrocinio de transacciones.",
    content: [
      "Uno de los mayores obstáculos para la adopción Web3 en comercio exterior es exigir a cada agente portuario mantener saldos nativos de ETH o POL.",
      "Con ATP Terminal y el Xetcore Dual-Network Relayer, los usuarios firman mensajes estructurados EIP-712 desde ubicated-wallet y el relayer ejecuta assertTruthWithSignature patrocinando el gas.",
      "El sistema incluye rate-limiting por IP, validación estricta de hashes de 32 bytes y auto-aprobación de bonos en XET y USDC.e."
    ],
    category: "Programación",
    author: "Ingeniería de Protocolo",
    publishedAt: "2026-05-04",
    readTime: "5 min",
    views: 1105,
    featured: false,
    tags: ["ATP Terminal", "Relayer", "Meta-TX", "UX"]
  },
  {
    id: "post-carbon-esg-metrics",
    slug: "analisis-huella-carbono-cadenas-suministro",
    title: "Análisis ESG: Trazabilidad verificable de huella de carbono en Agro-Export y Minería",
    excerpt: "Métricas en tiempo real en el Fincoterm Dashboard para cumplimiento regulatorio europeo (CBAM) y financiamiento verde.",
    content: [
      "El nuevo Fincoterm Dashboard unificado integra métricas de cumplimiento de riesgo y huella de carbono por lote exportado.",
      "Casos de estudio como Café Colombiano (Agro-Export), Paneles Solares (Energía), Vacunas (Salud) y Cobalto Ético (Minería) demuestran cómo vincular pagos escrow con evidencia ambiental auditable."
    ],
    category: "Análisis",
    author: "Investigación ESG",
    publishedAt: "2026-04-27",
    readTime: "7 min",
    views: 980,
    featured: false,
    tags: ["ESG", "Carbono", "Dashboard", "CBAM"]
  },
  {
    id: "post-dao-governance-v1",
    slug: "lanzamiento-dao-xetcore-gobernanza",
    title: "Lanzamiento de DAO XETCore: Gobernanza comunitaria de parámetros del Oráculo y Gremios",
    excerpt: "Los poseedores de XET ya pueden crear propuestas XIP y votar sobre el enrutamiento de gremios, bonos de disputa y comisiones.",
    content: [
      "La DAO XETCore entra en operación con más de 4,328 miembros registrados en la comunidad de desarrolladores y operadores.",
      "Las primeras propuestas (XIP-01, XIP-02 y XIP-03) establecen los parámetros iniciales de enrutamiento Dual-L3, requisitos de bono XET en el oráculo optimista y distribución de recompensas de staking."
    ],
    category: "Noticias",
    author: "Fundación XETCore",
    publishedAt: "2026-04-19",
    readTime: "4 min",
    views: 2130,
    featured: true,
    tags: ["DAO", "Gobernanza", "XIP", "XET"]
  }
];

export const GUILD_NETWORK_MAP = {
  BULK_ENERGY: "arbitrum",
  MINING: "arbitrum",
  INSURANCE: "arbitrum",
  PHARMA: "arbitrum",
  AEROSPACE: "arbitrum",
  AUTOMOTIVE: "arbitrum",
  LOGISTICS: "arbitrum",
  PERISHABLES: "polygon",
  SEAFOOD: "polygon",
  FREIGHT: "polygon",
  TEXTILES: "polygon",
  FOOD_DRY: "polygon",
  ELECTRONICS: "polygon",
  CONSTRUCTION: "polygon",
  CHEMICAL: "polygon",
  RETAIL: "polygon",
};

export const daoStore = {
  totalMembers: 4328,
  proposals: [
    {
      id: "XIP-01",
      title: "Enrutamiento Dual-L3 para Gremios de Perecederos y Cadena de Frío",
      description: "Aprobar la migración automática de los gremios PERISHABLES y SEAFOOD hacia liquidación rápida en Polygon / ZK Stack con finalidad menor a 5 segundos.",
      category: "Protocolo",
      author: "0xf39F...2266",
      status: "active",
      createdAt: "2026-05-15T10:00:00Z",
      endsAt: "2026-06-30T23:59:59Z",
      votesFor: 184500,
      votesAgainst: 14200,
      votesAbstain: 8900,
      quorum: 150000,
      voters: {}
    },
    {
      id: "XIP-02",
      title: "Ajuste de Bono Mínimo XET en XetcoreOptimisticOracle",
      description: "Establecer un bono dinámico de 250 XET para aserciones estándar y 1,000 XET para contratos Fincoterm superiores a $500,000 USD.",
      category: "Oráculo",
      author: "0x7099...79C8",
      status: "active",
      createdAt: "2026-05-19T14:30:00Z",
      endsAt: "2026-07-05T23:59:59Z",
      votesFor: 129400,
      votesAgainst: 31500,
      votesAbstain: 12000,
      quorum: 150000,
      voters: {}
    },
    {
      id: "XIP-03",
      title: "Activación de Fondo Comunitario para SDKs de θ̂Lang y ATP Terminal",
      description: "Asignar 50,000 XET del tesoro de la DAO para subvenciones a desarrolladores que construyan adaptadores IoT y clientes TypeScript/Rust.",
      category: "Tesorería",
      author: "0x3C44...93BC",
      status: "closed",
      result: "approved",
      createdAt: "2026-04-10T09:00:00Z",
      endsAt: "2026-05-01T23:59:59Z",
      votesFor: 312000,
      votesAgainst: 19800,
      votesAbstain: 15400,
      quorum: 150000,
      voters: {}
    }
  ]
};
