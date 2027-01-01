import { ethers } from "ethers";
import { dbQuery } from "./_db.js";

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "tempmail.com",
  "10minutemail.com",
  "yopmail.com",
  "sharklasers.com",
  "throwawaymail.com",
  "trashmail.com",
]);

export function getClientIp(req) {
  const fwd = req.headers?.["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  const realIp = req.headers?.["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }
  return "unknown";
}

/**
 * Global PostgreSQL-backed rate limiter (works across all Vercel serverless instances).
 */
export async function checkGlobalRateLimit({ key, limit, windowSeconds }) {
  try {
    const res = await dbQuery(
      `INSERT INTO xetcore_rate_limits (key, count, reset_at)
       VALUES ($1, 1, NOW() + ($2 || ' seconds')::interval)
       ON CONFLICT (key)
       DO UPDATE SET
         count = CASE
           WHEN xetcore_rate_limits.reset_at < NOW() THEN 1
           ELSE xetcore_rate_limits.count + 1
         END,
         reset_at = CASE
           WHEN xetcore_rate_limits.reset_at < NOW() THEN NOW() + ($2 || ' seconds')::interval
           ELSE xetcore_rate_limits.reset_at
         END
       RETURNING count, reset_at`,
      [key, String(windowSeconds)]
    );
    const count = Number(res?.rows?.[0]?.count ?? 1);
    return {
      allowed: count <= limit,
      count,
      limit,
      resetAt: res?.rows?.[0]?.reset_at ?? null,
    };
  } catch (err) {
    console.error("[xetcore/_security rateLimit]", err);
    // Fail open only if DB is transiently unreachable
    return { allowed: true, count: 0, limit };
  }
}

export function validateAntiBotEmail(email, honeypot = "") {
  if (honeypot && String(honeypot).trim().length > 0) {
    return { ok: false, error: "Solicitud rechazada por validación anti-bot." };
  }
  const clean = String(email || "").trim().toLowerCase();
  const [local, domain] = clean.split("@");
  if (!local || !domain || !domain.includes(".")) {
    return { ok: false, error: "Correo electrónico inválido." };
  }
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return { ok: false, error: "No se permiten correos temporales." };
  }
  if (domain === "gmail.com" || domain === "googlemail.com") {
    const dots = (local.match(/\./g) ?? []).length;
    if (dots >= 4 || local.includes("+")) {
      return { ok: false, error: "Correo bloqueado por políticas anti-spam." };
    }
  }
  return { ok: true, cleanEmail: clean };
}

export function verifyWalletSignature(expectedAddress, message, signature) {
  if (!expectedAddress || !message || !signature) return false;
  try {
    const recovered = ethers.verifyMessage(String(message), String(signature));
    return recovered.toLowerCase() === String(expectedAddress).toLowerCase();
  } catch {
    return false;
  }
}
