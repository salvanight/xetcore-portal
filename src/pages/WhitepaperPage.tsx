import {
  BookOpen,
  ShieldCheck,
  Layers,
  Cpu,
  Printer,
  ExternalLink,
  ArrowRight,
  Lock,
  GitBranch,
  Globe,
} from "lucide-react";
import { Link } from "../lib/router";

const LIVE_CONTRACTS = [
  {
    name: "XetcoreGasToken (XET)",
    role: "Token de bonos del Oráculo, gobernanza XIP y anclaje por lotes",
    address: "0xea439FBD0426890dC0fd7Ce0aDb9eb98c2Ae7195",
  },
  {
    name: "XetcoreOptimisticOracle",
    role: "Oráculo optimista para aserciones logísticas y verificación de hitos",
    address: "0x48fb5bAE2C63008DB631BC29777d392CD08cE852",
  },
  {
    name: "SafeInverMirror",
    role: "Espejo criptográfico on-chain de certificados KYC/KYB y pólizas ShockAbsorb™",
    address: "0x1C882427f722d80F74bB4e25325cBD270F31fd7A",
  },
  {
    name: "WrapSPVAndOTCMirror",
    role: "Registro de SPVs transnacionales, tramos, swaps Crossborder y liquidación OTC",
    address: "0x33ac9eEe11b94912B1ad601190B5eb1697Cc538E",
  },
  {
    name: "UbicatedEcosystemAnchor",
    role: "Anclaje de raíces Merkle (keccak256) para operaciones Web2 de alto volumen",
    address: "0xDb8651ED54Dc021e464FE201beFeDCb4dC171091",
  },
];

export function WhitepaperPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <header className="space-y-5 border-b border-border pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-mono text-emerald-500">
            <BookOpen className="w-3.5 h-3.5" />
            FINCOTERMS™ &amp; XETCORE WHITEPAPER · v2.1 PUBLIC EDITION
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-1.5 text-xs font-medium hover:bg-secondary print:hidden"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir / PDF
          </button>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
          Fincoterms™: Infraestructura Programable de Comercio Internacional y Base del Ecosistema XEtcore
        </h1>

        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          Cómo la transformación de los Incoterms® clásicos en contratos inteligentes auditables,
          combinada con una arquitectura híbrida Web2 + Dual-L3, elimina la fricción documental,
          protege el capital en tránsito y lleva Web3 al comercio físico real sin exponer datos
          privados ni exigir gas al usuario final.
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-muted-foreground pt-1">
          <span>Autores: XEtcore Core Research &amp; Ubicated™ Engineering</span>
          <span>·</span>
          <span>Clasificación: Public Edition (Parámetros comerciales bajo NDA)</span>
        </div>
      </header>

      {/* 1. Abstract & Problem */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Globe className="w-5 h-5 text-emerald-500" />
          1. Abstract y el Problema Estructural del Comercio Exterior
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
          El comercio internacional mueve trillones de dólares cada año sobre una paradoja
          tecnológica: mientras la logística física evoluciona con telemetría IoT y seguimiento
          satelital, la capa contractual y financiera sigue dependiendo de documentos estáticos
          (PDFs, cartas de crédito tradicionales, conciliaciones manuales) y reglas{" "}
          <strong className="text-foreground">Incoterms®</strong> que definen responsabilidades
          sobre papel, pero <strong className="text-foreground">no ejecutan pagos ni validan hitos por sí mismas</strong>.
        </p>
        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Fincoterms™ (Financial Incoterms)</strong> nace como
          la evolución programable de esos estándares: cada cláusula comercial (FOB, CIF, DAP, CIP,
          EXW) se modela como una máquina de estados determinista que vincula evidencia física
          verificable (Bill of Lading, inspección de calidad, despacho aduanal, entrega en puerto)
          con la liberación progresiva de tramos de pago y garantías de cumplimiento.
        </p>
      </section>

      {/* 2. Why Fincoterms is the foundation of XEtcore */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-500" />
          2. Fincoterms™ como Piedra Angular del XEtcore Ecosystem
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
          <strong className="text-foreground">XEtcore</strong> no es una blockchain genérica
          buscando casos de uso: toda su arquitectura fue diseñada de abajo hacia arriba para
          ejecutar <strong className="text-foreground">Fincoterms™</strong> a escala global. Cada
          capa del protocolo resuelve una restricción concreta del comercio real:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <p className="text-xs font-mono uppercase text-emerald-500">Capa 1 · Contratos &amp; Factory</p>
            <h3 className="font-semibold">FincotermFactory (Clones EIP-1167)</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Permite instanciar miles de operaciones comerciales reutilizando plantillas auditadas
              por gremio industrial, reduciendo drásticamente el costo de despliegue y garantizando
              aislamiento completo de estado y fondos por embarque.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <p className="text-xs font-mono uppercase text-emerald-500">Capa 2 · Verdad Física</p>
            <h3 className="font-semibold">XetcoreOptimisticOracle + Meta-TX</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Convierte eventos del mundo real (aduanas, puertos, sensores de cadena de frío,
              certificados KYB) en aserciones criptográficas respaldadas por bonos en{" "}
              <code className="text-foreground">XET</code> y patrocinadas sin gas para el operador
              logístico mediante firmas EIP-712.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <p className="text-xs font-mono uppercase text-emerald-500">Capa 3 · Enrutamiento Dual-L3</p>
            <h3 className="font-semibold">Optimistic L3 + Polygon / ZK Stack</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Los 16 gremios industriales se enrutan automáticamente según su perfil de riesgo:
              sectores de alto valor y garantía extendida (Energía, Minería, Seguros, Farma) operan
              con seguridad optimista; perecederos, carga general y retail liquidan con finalidad
              rápida en segundos.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <p className="text-xs font-mono uppercase text-emerald-500">Capa 4 · Espejo Híbrido Web2+Web3</p>
            <h3 className="font-semibold">Privacidad Corporativa + Prueba Pública</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Los expedientes confidenciales (facturas, KYC, contratos SPV) permanecen cifrados en
              bases de datos aisladas y bóvedas del cliente, mientras que únicamente sus huellas{" "}
              <code className="text-foreground">keccak256</code> y raíces Merkle se anclan en
              XEtcore.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Symbolic Mathematical Model (IP-Protected) */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Cpu className="w-5 h-5 text-emerald-500" />
          3. Formulación Simbólica del Protocolo (Public Edition)
        </h2>
        <div className="rounded-xl border border-border bg-secondary/40 p-5 font-mono text-xs sm:text-sm space-y-3 overflow-x-auto">
          <p className="text-foreground">
            <strong>1) Huella de Plantilla Fincoterm:</strong>
            <br />
            T_id = keccak256(Guild_id ‖ Incoterm ‖ Currency ‖ TrancheVector ‖ Conditions)
          </p>
          <p className="text-foreground">
            <strong>2) Transición de Estado por Hito Verificado:</strong>
            <br />
            S_(t+1) = Φ(S_t, Assert(H_event, Bond_XET), Δt_liveness) ⇒ Release(Tranche_k, Stablecoin)
          </p>
          <p className="text-foreground">
            <strong>3) Anclaje Híbrido Web2 → Web3 (Zero-PII):</strong>
            <br />
            R_batch = MerkleRoot(H(rec_1), H(rec_2), …, H(rec_n)) ↦ ChainVerify(R_batch, Leaf_i, Proof_i) ∈ &#123;0, 1&#125;
          </p>
        </div>
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-muted-foreground">
          <Lock className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
          <span>
            <strong>Cláusula de Propiedad Intelectual (NDA):</strong> Los coeficientes actuariales,
            matrices de ponderación AML/riesgo, parámetros exactos de distribución de comisiones y
            reglas propietarias de enrutamiento se omiten deliberadamente en esta Edición Pública y
            están disponibles únicamente para socios institucionales bajo Acuerdo de Confidencialidad.
          </span>
        </div>
      </section>

      {/* 4. Tokenomics & Dual-Currency */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-emerald-500" />
          4. Separación Monetaria: Liquidación en Stablecoins + Seguridad en XET
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
          Un error frecuente en proyectos Web3 de comercio exterior es obligar a exportadores e
          importadores a asumir volatilidad cripto en sus facturas. XEtcore resuelve esto separando
          dos funciones económicas:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-sm text-muted-foreground">
          <li>
            <strong className="text-foreground">Liquidación Comercial (USDC):</strong> Los montos
            de embarques, tramos SPV y liquidaciones OTC se denominan y liquidan en moneda estable
            paritaria al dólar, protegiendo el margen operativo de compradores y vendedores.
          </li>
          <li>
            <strong className="text-foreground">Infraestructura, Oráculo y Gobernanza (XET):</strong>{" "}
            El token nativo <code className="text-foreground">XET</code> respalda los bonos de
            veracidad de <code className="text-foreground">XetcoreOptimisticOracle</code>, financia
            el empaquetado de lotes por gremio y otorga peso verificable de voto en la DAO (propuestas
            XIP).
          </li>
        </ul>
      </section>

      {/* 5. Live Deployed Architecture */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          5. Contratos Activos en Red (Polygon Amoy Testnet · Chain ID 80002)
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-secondary/50 font-mono text-[11px] uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Contrato</th>
                <th className="px-4 py-3">Función en el Ecosistema</th>
                <th className="px-4 py-3">Dirección Verificable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {LIVE_CONTRACTS.map((c) => (
                <tr key={c.name} className="hover:bg-secondary/20">
                  <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">{c.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.role}</td>
                  <td className="px-4 py-3 font-mono text-xs">
                    <a
                      href={`https://amoy.polygonscan.com/address/${c.address}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-500 hover:underline"
                    >
                      {c.address.slice(0, 10)}…{c.address.slice(-8)}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Flagship Real-World Adoption: Ubicated.com */}
      <section className="rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-6 sm:p-8 space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-500">
          CASO DE ÉXITO EN PRODUCCIÓN · REAL-WORLD WEB3
        </span>
        <h2 className="text-2xl font-bold">
          Ubicated.com: Llevando la Arquitectura XEtcore al Comercio Real
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          <strong className="text-foreground">Ubicated™</strong> (junto con sus plataformas
          hermanas <strong className="text-foreground">SafeInver™</strong> y{" "}
          <strong className="text-foreground">WrapSPV™</strong>) opera como la primera suite SaaS
          multi-vertical impulsada en producción sobre XEtcore: los usuarios gestionan logística
          global, validación KYC/KYB, coberturas modulares ShockAbsorb™, swaps Crossborder OTC y
          vehículos SPV con experiencia Web2 instantánea, mientras XEtcore ancla pruebas
          criptográficas verificables en blockchain sin cobrar gas al usuario final.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/casos"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Ver Caso de Éxito Ubicated.com completo
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="https://ubicated.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-medium hover:bg-secondary"
          >
            Visitar ubicated.com
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
