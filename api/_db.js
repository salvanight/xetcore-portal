import pg from "pg";
import { daoStore } from "./_data.js";
import { serverlessTemplates } from "./_factoryStore.js";

const { Pool } = pg;

let pool = null;
let schemaReady = false;

export function getPool() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;
  if (!pool) {
    const isLocal = url.includes("localhost") || url.includes("127.0.0.1");
    pool = new Pool({
      connectionString: url,
      max: 6,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 10_000,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return pool;
}

export async function ensureXetcoreSchema() {
  const p = getPool();
  if (!p) return false;
  if (schemaReady) return true;

  await p.query(`
    CREATE TABLE IF NOT EXISTS xetcore_templates (
      template_id TEXT PRIMARY KEY,
      guild_id TEXT NOT NULL,
      incoterm TEXT NOT NULL,
      currency TEXT NOT NULL,
      tranche_pcts JSONB NOT NULL DEFAULT '[100]'::jsonb,
      condition_count INTEGER NOT NULL DEFAULT 1,
      implementation TEXT NOT NULL,
      creator TEXT NOT NULL,
      usage_count INTEGER NOT NULL DEFAULT 1,
      created_at BIGINT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS xetcore_instances (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      guild_id TEXT NOT NULL,
      incoterm TEXT NOT NULL,
      currency TEXT NOT NULL,
      creator_wallet TEXT NOT NULL DEFAULT '',
      instance_ref TEXT NOT NULL,
      tx_hash TEXT NOT NULL,
      block_number INTEGER,
      gas_used INTEGER NOT NULL DEFAULT 0,
      chain_id INTEGER NOT NULL DEFAULT 80002,
      was_new_template BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS xetcore_dao_proposals (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Protocolo',
      author TEXT NOT NULL DEFAULT 'XETCore Core',
      status TEXT NOT NULL DEFAULT 'active',
      result TEXT,
      votes_for BIGINT NOT NULL DEFAULT 0,
      votes_against BIGINT NOT NULL DEFAULT 0,
      votes_abstain BIGINT NOT NULL DEFAULT 0,
      quorum BIGINT NOT NULL DEFAULT 150000,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      ends_at TIMESTAMPTZ NOT NULL
    );

    CREATE TABLE IF NOT EXISTS xetcore_dao_votes (
      proposal_id TEXT NOT NULL,
      voter TEXT NOT NULL,
      choice TEXT NOT NULL,
      weight BIGINT NOT NULL DEFAULT 2500,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (proposal_id, voter)
    );

    CREATE TABLE IF NOT EXISTS xetcore_support_tickets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'recibido',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS xetcore_subscribers (
      email TEXT PRIMARY KEY,
      source TEXT NOT NULL DEFAULT 'blog',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS xetcore_rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 1,
      reset_at TIMESTAMPTZ NOT NULL
    );

    CREATE TABLE IF NOT EXISTS xetcore_users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT,
      wallet_address TEXT,
      provider TEXT NOT NULL DEFAULT 'email',
      role TEXT NOT NULL DEFAULT 'member',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS xetcore_password_resets (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      used BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS xetcore_api_keys (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT 'Default Key',
      key_prefix TEXT NOT NULL,
      key_hash TEXT UNIQUE NOT NULL,
      request_count INTEGER NOT NULL DEFAULT 0,
      last_used_at TIMESTAMPTZ,
      revoked BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Seed initial templates once if empty
  const tplCount = await p.query("SELECT COUNT(*)::int AS c FROM xetcore_templates");
  if ((tplCount.rows[0]?.c ?? 0) === 0) {
    for (const t of serverlessTemplates) {
      await p.query(
        `INSERT INTO xetcore_templates
          (template_id, guild_id, incoterm, currency, tranche_pcts, condition_count, implementation, creator, usage_count, created_at)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9,$10)
         ON CONFLICT (template_id) DO NOTHING`,
        [
          t.templateId,
          t.guildId,
          t.incoterm,
          t.currency,
          JSON.stringify(t.tranchePcts),
          t.conditionCount,
          process.env.XETCORE_WRAPSPV_MIRROR || "0x33ac9eEe11b94912B1ad601190B5eb1697Cc538E",
          "0x96969Bc4290C8f8B86358bF17854f1e3b9E4Eba9",
          t.usageCount,
          t.createdAt,
        ]
      );
    }
  }

  // Seed initial DAO proposals once if empty
  const propCount = await p.query("SELECT COUNT(*)::int AS c FROM xetcore_dao_proposals");
  if ((propCount.rows[0]?.c ?? 0) === 0) {
    for (const pr of daoStore.proposals) {
      await p.query(
        `INSERT INTO xetcore_dao_proposals
          (id, title, description, category, author, status, result, votes_for, votes_against, votes_abstain, quorum, created_at, ends_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (id) DO NOTHING`,
        [
          pr.id,
          pr.title,
          pr.description,
          pr.category || "Protocolo",
          pr.author || "XETCore Core",
          pr.status || "active",
          pr.result || null,
          pr.votesFor || 0,
          pr.votesAgainst || 0,
          pr.votesAbstain || 0,
          pr.quorum || 150000,
          pr.createdAt || new Date().toISOString(),
          pr.endsAt || new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        ]
      );
    }
  }

  schemaReady = true;
  return true;
}

export async function dbQuery(text, params = []) {
  const p = getPool();
  if (!p) return null;
  await ensureXetcoreSchema();
  return p.query(text, params);
}
