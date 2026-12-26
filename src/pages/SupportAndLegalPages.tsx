import React, { useState } from "react";
import { Mail, MessageSquare, Phone, CheckCircle2, Shield, FileText, Cookie } from "lucide-react";
import { Link } from "../lib/router";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";

export function SupportPage() {
  const { t } = useI18n();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.submitSupport(form);
      setTicketId(res.ticket.id);
      setForm({ name: "", email: "", subject: "", message: "" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{t.support.title}</h1>
        <p className="text-muted-foreground">{t.support.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <MessageSquare className="w-5 h-5" />
          <h2 className="font-semibold">{t.support.chatTitle}</h2>
          <p className="text-xs text-muted-foreground">{t.support.chatDesc}</p>
          <Link to="/docs/faq" className="text-xs underline font-medium inline-block pt-1">
            {t.support.quickGuide}
          </Link>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <Mail className="w-5 h-5" />
          <h2 className="font-semibold">{t.support.emailTitle}</h2>
          <p className="text-xs text-muted-foreground">soporte@xetcore.com</p>
          <p className="text-xs text-muted-foreground">{t.support.emailResp}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <Phone className="w-5 h-5" />
          <h2 className="font-semibold">{t.support.entTitle}</h2>
          <p className="text-xs text-muted-foreground">{t.support.entDesc}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 sm:p-8 max-w-2xl space-y-5">
        <h2 className="text-xl font-semibold">{t.support.formTitle}</h2>

        {ticketId && (
          <div className="rounded-lg border border-border bg-secondary/60 p-4 flex items-center gap-3 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <span>
              Ticket <strong>{ticketId}</strong> {t.support.ticketOk}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder={t.support.namePlaceholder}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="h-10 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              type="email"
              required
              placeholder={t.support.emailPlaceholder}
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="h-10 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <input
            type="text"
            required
            placeholder={t.support.subjectPlaceholder}
            value={form.subject}
            onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <textarea
            required
            rows={4}
            placeholder={t.support.msgPlaceholder}
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            className="w-full p-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="submit"
            disabled={submitting}
            className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
          >
            {submitting ? t.support.sending : t.support.sendBtn}
          </button>
        </form>
      </div>
    </div>
  );
}

export function LegalPage({ type }: { type: "privacidad" | "terminos" | "cookies" }) {
  const { t } = useI18n();
  const content = {
    privacidad: {
      icon: <Shield className="w-5 h-5" />,
      title: t.footer.privacy,
      paragraphs: [
        "XETCore respeta la privacidad de desarrolladores y operadores. Las direcciones públicas de wallet y firmas EIP-712 se utilizan únicamente para autenticar sesiones y patrocinar meta-transacciones en Arbitrum Orbit y Polygon.",
        "No vendemos datos personales a terceros. Los tickets de soporte y suscripciones al boletín se almacenan exclusivamente para responder solicitudes y comunicar actualizaciones técnicas.",
      ],
    },
    terminos: {
      icon: <FileText className="w-5 h-5" />,
      title: t.footer.terms,
      paragraphs: [
        "El uso de la plataforma XETCore, el Fincoterm Dashboard, el Relayer Dual-L3 y las herramientas de gobernanza DAO está sujeto a la verificación independiente de las transacciones firmadas por cada usuario.",
        "Los contratos inteligentes y entornos de prueba (Arbitrum Sepolia / localhost) se proveen tal cual para fines de desarrollo, auditoría y operación comercial autorizada.",
      ],
    },
    cookies: {
      icon: <Cookie className="w-5 h-5" />,
      title: t.footer.cookies,
      paragraphs: [
        "Utilizamos almacenamiento local y cookies esenciales para conservar tu preferencia de tema (Claro, Oscuro o Terminal), idioma (ES/EN/ZH) y mantener activa tu sesión de wallet.",
        "Las categorías funcionales, analíticas y de marketing son opcionales y pueden configurarse desde el banner de consentimiento.",
      ],
    },
  }[type];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div className="flex items-center gap-2.5">
        {content.icon}
        <h1 className="text-3xl font-bold">{content.title}</h1>
      </div>
      <p className="text-xs text-muted-foreground">2026 · XETCore Ecosystem</p>
      <div className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-foreground/90">
        {content.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}
