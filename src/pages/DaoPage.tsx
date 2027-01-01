import React, { useEffect, useState } from "react";
import { Users, FileCheck2, Vote, Percent, Plus, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Link, useRouter } from "../lib/router";
import { useAuth } from "../lib/auth";
import { api, type DaoProposal, type DaoResponse } from "../lib/api";
import { useI18n } from "../lib/i18n";

export function DaoPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [data, setData] = useState<DaoResponse | null>(null);
  const [tab, setTab] = useState<"active" | "closed" | "all">("active");
  const [votingId, setVotingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadDao = () => {
    api.getDaoProposals().then(setData).catch(() => {});
  };

  useEffect(() => {
    loadDao();
  }, []);

  const handleVote = async (proposal: DaoProposal, choice: "for" | "against" | "abstain") => {
    if (!user) {
      setFeedback(t.dao.loginToVote);
      return;
    }
    setVotingId(proposal.id);
    setFeedback(null);
    try {
      await api.voteDaoProposal(proposal.id, {
        voter: user.walletAddress,
        choice,
        weight: 12500,
      });
      setFeedback(t.dao.voteSuccess.replace("{id}", proposal.id));
      loadDao();
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : "Error");
    } finally {
      setVotingId(null);
    }
  };

  const filtered = (data?.proposals || []).filter((p) => {
    if (tab === "active") return p.status === "active";
    if (tab === "closed") return p.status === "closed";
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-bold tracking-tight">{t.dao.title}</h1>
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              Consejo Técnico · Señalización Consultiva EIP-191
            </span>
          </div>
          <p className="text-muted-foreground">{t.dao.subtitle}</p>
        </div>
        <Link
          to="/xips/nueva"
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 self-start"
        >
          <Plus className="w-4 h-4" />
          {t.dao.createBtn}
        </Link>
      </div>

      {/* Principios transparentes de Gobernanza XIP */}
      <div className="rounded-xl border border-border bg-card/70 p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="space-y-1">
          <p className="font-semibold text-foreground">1. Estándares Abiertos (XIPs)</p>
          <p className="text-muted-foreground">
            Cualquier desarrollador u operador puede proponer plantillas Fincoterm, gremios logísticos, validadores de oráculo o mejoras de API/SDK.
          </p>
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-foreground">2. Señalización Consultiva (No Vinculante)</p>
          <p className="text-muted-foreground">
            Las firmas EIP-191 registran prioridad técnica y consenso comunitario sin custodia ni ejecución automática sobre fondos o tesorería.
          </p>
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-foreground">3. Ejecución Auditada por el Consejo</p>
          <p className="text-muted-foreground">
            El Consejo Técnico de XETCore valida seguridad y cumplimiento antes de integrar cambios a contratos en producción (descentralización progresiva).
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t.dao.mMembers}</span>
            <Users className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold">{(data?.metrics.totalMembers ?? 0).toLocaleString("en-US")}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t.dao.mActive}</span>
            <Vote className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold">{data?.metrics.activeProposals ?? 0}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t.dao.mApproved}</span>
            <FileCheck2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold">{data?.metrics.approvedProposals ?? 0}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t.dao.mParticipation}</span>
            <Percent className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold">{data?.metrics.avgParticipation ?? 0}%</p>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-border bg-secondary/60 px-4 py-3 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {[
          { id: "active" as const, label: t.dao.tabActive },
          { id: "closed" as const, label: t.dao.tabClosed },
          { id: "all" as const, label: t.dao.tabAll },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === item.id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Proposal List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
            {t.dao.empty}
          </div>
        ) : (
          filtered.map((p) => {
            const total = p.votesFor + p.votesAgainst + p.votesAbstain || 1;
            const pctFor = Math.round((p.votesFor / total) * 100);
            const pctAgainst = Math.round((p.votesAgainst / total) * 100);
            const myVote = user?.walletAddress ? p.voters?.[user.walletAddress] : undefined;

            return (
              <div key={p.id} className="rounded-xl border border-border bg-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-secondary font-semibold">{p.id}</span>
                    <span className="text-xs px-2 py-0.5 rounded border border-border text-muted-foreground">
                      {p.category}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        p.status === "active"
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {p.status === "active"
                        ? t.dao.statusActive
                        : p.result === "approved"
                        ? t.dao.statusApproved
                        : t.dao.statusClosed}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {t.dao.author}: {p.author}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold">{p.title}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      {t.dao.forLabel}: {p.votesFor.toLocaleString("en-US")} XET ({pctFor}%)
                    </span>
                    <span className="text-rose-600 dark:text-rose-400 font-medium">
                      {t.dao.againstLabel}: {p.votesAgainst.toLocaleString("en-US")} XET ({pctAgainst}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden flex">
                    <div className="bg-emerald-500 h-full" style={{ width: `${pctFor}%` }} />
                    <div className="bg-rose-500 h-full" style={{ width: `${pctAgainst}%` }} />
                  </div>
                </div>

                {p.status === "active" && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                    <button
                      type="button"
                      disabled={votingId === p.id}
                      onClick={() => handleVote(p, "for")}
                      className={`h-9 px-4 rounded-lg text-xs font-medium border transition-colors ${
                        myVote === "for"
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "border-border hover:bg-secondary"
                      }`}
                    >
                      {t.dao.voteFor}
                    </button>
                    <button
                      type="button"
                      disabled={votingId === p.id}
                      onClick={() => handleVote(p, "against")}
                      className={`h-9 px-4 rounded-lg text-xs font-medium border transition-colors ${
                        myVote === "against"
                          ? "bg-rose-600 text-white border-rose-600"
                          : "border-border hover:bg-secondary"
                      }`}
                    >
                      {t.dao.voteAgainst}
                    </button>
                    <button
                      type="button"
                      disabled={votingId === p.id}
                      onClick={() => handleVote(p, "abstain")}
                      className={`h-9 px-4 rounded-lg text-xs font-medium border transition-colors ${
                        myVote === "abstain" ? "bg-secondary font-bold border-foreground" : "border-border hover:bg-secondary"
                      }`}
                    >
                      {t.dao.voteAbstain}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function NewProposalPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Plantilla Fincoterm");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      await api.createDaoProposal({
        title,
        category,
        description,
        author: `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}`,
      });
      navigate("/xips");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
      <Link to="/xips" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> {t.dao.backDao}
      </Link>

      <div className="rounded-xl border border-border bg-card p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{t.dao.newTitle}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t.dao.newSub}</p>
        </div>

        {!user ? (
          <div className="rounded-lg border border-border bg-secondary/40 p-6 text-center space-y-3">
            <p className="text-sm font-medium">{t.dao.loginToCreate}</p>
            <Link
              to="/login?redirect=/xips/nueva"
              className="inline-flex items-center h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
            >
              {t.dao.loginWallet}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">{t.dao.fieldTitle}</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">{t.dao.fieldCategory}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="Plantilla Fincoterm">Plantilla Fincoterm</option>
                <option value="Gremio / Incoterm">Gremio / Incoterm</option>
                <option value="Oráculo & Validación">Oráculo &amp; Validación</option>
                <option value="API / SDK">API / SDK</option>
                <option value="Protocolo & Seguridad">Protocolo &amp; Seguridad</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">{t.dao.fieldDesc}</label>
              <textarea
                required
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
            >
              {submitting ? t.dao.publishing : t.dao.publishBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
