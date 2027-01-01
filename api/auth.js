import crypto from "node:crypto";
import { dbQuery } from "./_db.js";
import {
  checkGlobalRateLimit,
  getClientIp,
  validateAntiBotEmail,
  verifyWalletSignature,
} from "./_security.js";
import { escapeHtml, sendMail, wrapEmailHtml } from "./_email.js";

const COOKIE_NAME = "xetcore_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 días
const DEFAULT_TREASURY_VIEW_WALLET = "0x5731Ed813aCDcd0dA643ceb4508EfaCab9A8e48F";

function getSessionSecret() {
  const secret = process.env.XETCORE_SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
      throw new Error("XETCORE_SESSION_SECRET is not configured in production.");
    }
    return crypto.createHash("sha256").update("xetcore-local-dev-only-secret").digest();
  }
  return crypto.createHash("sha256").update(`xetcore-hmac:${secret}`).digest();
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signSession(payload) {
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

function verifySession(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(body)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!parsed?.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers?.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

function setSessionCookie(res, payload) {
  const token = signSession(payload);
  const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProd) attrs.push("Secure");
  res.setHeader("Set-Cookie", attrs.join("; "));
}

function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
  const attrs = [
    `${COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isProd) attrs.push("Secure");
  res.setHeader("Set-Cookie", attrs.join("; "));
}

function toPublicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    walletAddress: row.wallet_address || DEFAULT_TREASURY_VIEW_WALLET,
    provider: row.provider || "email",
    role: row.role || "member",
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const action = String(req.query?.action || "").toLowerCase();
  const ip = getClientIp(req);

  // 1. GET /api/auth/me
  if (action === "me" && req.method === "GET") {
    const cookies = parseCookies(req);
    const session = verifySession(cookies[COOKIE_NAME]);
    if (!session?.id) {
      return res.status(200).json({ authenticated: false, user: null });
    }
    try {
      const r = await dbQuery(
        "SELECT id, email, name, wallet_address, provider, role FROM xetcore_users WHERE id = $1",
        [session.id]
      );
      if (r?.rows?.[0]) {
        const u = r.rows[0];
        if (u.role === "suspended") {
          clearSessionCookie(res);
          return res.status(403).json({ authenticated: false, user: null, error: "Cuenta suspendida." });
        }
        return res.status(200).json({ authenticated: true, user: toPublicUser(u) });
      }
    } catch (err) {
      console.error("[api/auth/me]", err);
    }
    return res.status(200).json({ authenticated: true, user: session });
  }

  // 2. POST /api/auth/logout
  if (action === "logout" && req.method === "POST") {
    clearSessionCookie(res);
    return res.status(200).json({ ok: true });
  }

  // 3. POST /api/auth/register
  if (action === "register" && req.method === "POST") {
    const { name, email, password, website } = req.body || {};
    const rl = await checkGlobalRateLimit({
      key: `xet:auth:reg:${ip}`,
      limit: 5,
      windowSeconds: 3600,
    });
    if (!rl.allowed) {
      return res.status(429).json({ error: "Demasiados intentos de registro. Intenta más tarde." });
    }

    const emailCheck = validateAntiBotEmail(email, website);
    if (!emailCheck.ok) {
      return res.status(400).json({ error: emailCheck.error });
    }
    const cleanName = String(name || "").trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({ error: "Ingresa un nombre válido (2 a 80 caracteres)." });
    }
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: "La contraseña debe tener al menos 8 caracteres." });
    }

    try {
      const existing = await dbQuery("SELECT id FROM xetcore_users WHERE email = $1", [
        emailCheck.cleanEmail,
      ]);
      if (existing?.rows?.length) {
        return res.status(409).json({ error: "Este correo ya está registrado. Inicia sesión." });
      }

      const id = `xet_u_${crypto.randomBytes(8).toString("hex")}`;
      const passwordHash = hashPassword(String(password));
      const inserted = await dbQuery(
        `INSERT INTO xetcore_users (id, email, name, password_hash, wallet_address, provider, role)
         VALUES ($1, $2, $3, $4, $5, 'email', 'member')
         RETURNING id, email, name, wallet_address, provider, role`,
        [id, emailCheck.cleanEmail, cleanName, passwordHash, DEFAULT_TREASURY_VIEW_WALLET]
      );
      const user = toPublicUser(inserted.rows[0]);
      setSessionCookie(res, user);
      return res.status(201).json({ ok: true, user });
    } catch (err) {
      console.error("[api/auth/register]", err);
      return res.status(500).json({ error: "No se pudo crear la cuenta en este momento." });
    }
  }

  // 4. POST /api/auth/login
  if (action === "login" && req.method === "POST") {
    const { email, password } = req.body || {};
    const rl = await checkGlobalRateLimit({
      key: `xet:auth:login:${ip}`,
      limit: 12,
      windowSeconds: 900,
    });
    if (!rl.allowed) {
      return res.status(429).json({ error: "Demasiados intentos de inicio de sesión. Espera 15 minutos." });
    }

    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !password) {
      return res.status(400).json({ error: "Correo y contraseña requeridos." });
    }

    try {
      const r = await dbQuery(
        "SELECT id, email, name, password_hash, wallet_address, provider, role FROM xetcore_users WHERE email = $1",
        [cleanEmail]
      );
      const row = r?.rows?.[0];
      if (!row || !row.password_hash || !verifyPassword(String(password), row.password_hash)) {
        return res.status(401).json({ error: "Credenciales inválidas." });
      }
      if (row.role === "suspended") {
        return res.status(403).json({ error: "Esta cuenta ha sido suspendida por políticas de seguridad." });
      }
      await dbQuery("UPDATE xetcore_users SET last_login_at = NOW() WHERE id = $1", [row.id]);
      const user = toPublicUser(row);
      setSessionCookie(res, user);
      return res.status(200).json({ ok: true, user });
    } catch (err) {
      console.error("[api/auth/login]", err);
      return res.status(500).json({ error: "Error al iniciar sesión." });
    }
  }

  // 5. POST /api/auth/wallet (SIWE EIP-191 verified wallet session)
  if (action === "wallet" && req.method === "POST") {
    const { address, message, signature } = req.body || {};
    const cleanAddr = String(address || "").trim();
    if (!/^0x[a-fA-F0-9]{40}$/.test(cleanAddr)) {
      return res.status(400).json({ error: "Dirección de wallet inválida." });
    }
    if (!verifyWalletSignature(cleanAddr, message, signature)) {
      return res.status(401).json({ error: "Firma criptográfica EIP-191 inválida." });
    }

    const walletEmail = `${cleanAddr.toLowerCase()}@wallet.xetcore.network`;
    const shortName = `${cleanAddr.slice(0, 6)}...${cleanAddr.slice(-4)}`;

    try {
      const existing = await dbQuery(
        "SELECT id, email, name, wallet_address, provider, role FROM xetcore_users WHERE LOWER(wallet_address) = LOWER($1) AND provider = 'metamask'",
        [cleanAddr]
      );
      let row = existing?.rows?.[0];
      if (!row) {
        const id = `xet_w_${crypto.randomBytes(8).toString("hex")}`;
        const ins = await dbQuery(
          `INSERT INTO xetcore_users (id, email, name, wallet_address, provider, role)
           VALUES ($1, $2, $3, $4, 'metamask', 'member')
           ON CONFLICT (email) DO UPDATE SET last_login_at = NOW()
           RETURNING id, email, name, wallet_address, provider, role`,
          [id, walletEmail, shortName, cleanAddr]
        );
        row = ins.rows[0];
      } else {
        if (row.role === "suspended") {
          return res.status(403).json({ error: "Wallet suspendida por políticas de seguridad." });
        }
        await dbQuery("UPDATE xetcore_users SET last_login_at = NOW() WHERE id = $1", [row.id]);
      }
      const user = toPublicUser(row);
      setSessionCookie(res, user);
      return res.status(200).json({ ok: true, user });
    } catch (err) {
      console.error("[api/auth/wallet]", err);
      return res.status(500).json({ error: "No se pudo autenticar la wallet." });
    }
  }

  // 6. POST /api/auth/recover (sends real reset email via Resend)
  if (action === "recover" && req.method === "POST") {
    const { email, website } = req.body || {};
    const rl = await checkGlobalRateLimit({
      key: `xet:auth:recover:${ip}`,
      limit: 3,
      windowSeconds: 3600,
    });
    if (!rl.allowed) {
      return res.status(429).json({ error: "Límite de solicitudes alcanzado. Intenta en 1 hora." });
    }

    const emailCheck = validateAntiBotEmail(email, website);
    if (!emailCheck.ok) {
      return res.status(400).json({ error: emailCheck.error });
    }

    try {
      const r = await dbQuery("SELECT id, name, email FROM xetcore_users WHERE email = $1", [
        emailCheck.cleanEmail,
      ]);
      const row = r?.rows?.[0];
      if (row) {
        const rawToken = crypto.randomBytes(32).toString("hex");
        const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
        await dbQuery(
          `INSERT INTO xetcore_password_resets (token_hash, user_id, email, expires_at)
           VALUES ($1, $2, $3, NOW() + INTERVAL '30 minutes')`,
          [tokenHash, row.id, row.email]
        );
        const resetUrl = `https://www.xetcore.com/recuperar-password?token=${rawToken}`;
        await sendMail({
          to: row.email,
          subject: "Restablece tu contraseña en XETCore",
          html: wrapEmailHtml({
            title: "Recuperación de contraseña",
            preheader: "Enlace seguro válido por 30 minutos",
            bodyHtml: `
              <p>Hola <strong>${escapeHtml(row.name)}</strong>,</p>
              <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong>XETCore</strong>.</p>
              <p style="margin:20px 0;">
                <a href="${resetUrl}" style="display:inline-block;padding:12px 20px;background:#22c55e;color:#052e16;font-weight:700;border-radius:8px;text-decoration:none;">
                  Restablecer contraseña
                </a>
              </p>
              <p style="font-size:12px;color:#9ca3af;">Este enlace expira en 30 minutos y solo puede utilizarse una vez. Si no solicitaste este cambio, ignora este mensaje.</p>
            `,
          }),
          text: `Hola ${row.name}, restablece tu contraseña en XETCore aquí (válido 30 min): ${resetUrl}`,
        });
      }
      // Always return 200 to prevent account enumeration
      return res.status(200).json({
        ok: true,
        message: "Si el correo existe en nuestra plataforma, recibirás un enlace de recuperación en unos instantes.",
      });
    } catch (err) {
      console.error("[api/auth/recover]", err);
      return res.status(500).json({ error: "No se pudo procesar la solicitud de recuperación." });
    }
  }

  // 7. POST /api/auth/reset (consumes one-time token & updates password)
  if (action === "reset" && req.method === "POST") {
    const { token, password } = req.body || {};
    if (!token || !password || String(password).length < 8) {
      return res.status(400).json({ error: "Token inválido o contraseña menor a 8 caracteres." });
    }

    const tokenHash = crypto.createHash("sha256").update(String(token)).digest("hex");
    try {
      const r = await dbQuery(
        `SELECT token_hash, user_id, email FROM xetcore_password_resets
         WHERE token_hash = $1 AND used = FALSE AND expires_at > NOW()`,
        [tokenHash]
      );
      const row = r?.rows?.[0];
      if (!row) {
        return res.status(400).json({ error: "El enlace de recuperación expiró o ya fue utilizado." });
      }
      const newHash = hashPassword(String(password));
      await dbQuery("UPDATE xetcore_users SET password_hash = $1 WHERE id = $2", [
        newHash,
        row.user_id,
      ]);
      await dbQuery("UPDATE xetcore_password_resets SET used = TRUE WHERE token_hash = $1", [
        tokenHash,
      ]);
      return res.status(200).json({ ok: true, message: "Contraseña actualizada correctamente." });
    } catch (err) {
      console.error("[api/auth/reset]", err);
      return res.status(500).json({ error: "No se pudo restablecer la contraseña." });
    }
  }

  // 8. GET /api/auth/apikeys (list user's developer API keys)
  if (action === "apikeys" && req.method === "GET") {
    const cookies = parseCookies(req);
    const session = verifySession(cookies[COOKIE_NAME]);
    if (!session?.id) {
      return res.status(401).json({ error: "Inicia sesión para gestionar tus API Keys." });
    }
    try {
      const r = await dbQuery(
        `SELECT id, label, key_prefix, request_count, last_used_at, created_at
         FROM xetcore_api_keys
         WHERE user_id = $1 AND revoked = FALSE
         ORDER BY created_at DESC`,
        [session.id]
      );
      return res.status(200).json({ keys: r?.rows || [] });
    } catch (err) {
      console.error("[api/auth/apikeys]", err);
      return res.status(500).json({ error: "No se pudieron cargar las API Keys." });
    }
  }

  // 9. POST /api/auth/apikeys-create (create new developer API key, shown once)
  if (action === "apikeys-create" && req.method === "POST") {
    const cookies = parseCookies(req);
    const session = verifySession(cookies[COOKIE_NAME]);
    if (!session?.id) {
      return res.status(401).json({ error: "Inicia sesión para crear una API Key." });
    }
    const label = String(req.body?.label || "Testnet Sandbox Key").trim().slice(0, 60) || "Testnet Sandbox Key";
    try {
      const countRes = await dbQuery(
        "SELECT COUNT(*)::int AS c FROM xetcore_api_keys WHERE user_id = $1 AND revoked = FALSE",
        [session.id]
      );
      if ((countRes?.rows?.[0]?.c ?? 0) >= 5) {
        return res.status(400).json({ error: "Límite alcanzado: máximo 5 API Keys activas por cuenta." });
      }
      const id = `xkey_${crypto.randomBytes(6).toString("hex")}`;
      const rawKey = `xet_test_${crypto.randomBytes(20).toString("hex")}`;
      const keyPrefix = `${rawKey.slice(0, 15)}...${rawKey.slice(-4)}`;
      const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

      const ins = await dbQuery(
        `INSERT INTO xetcore_api_keys (id, user_id, label, key_prefix, key_hash)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, label, key_prefix, request_count, last_used_at, created_at`,
        [id, session.id, label, keyPrefix, keyHash]
      );
      return res.status(201).json({
        ok: true,
        apiKey: rawKey,
        record: ins.rows[0],
      });
    } catch (err) {
      console.error("[api/auth/apikeys-create]", err);
      return res.status(500).json({ error: "No se pudo generar la API Key." });
    }
  }

  // 10. POST /api/auth/apikeys-revoke
  if (action === "apikeys-revoke" && req.method === "POST") {
    const cookies = parseCookies(req);
    const session = verifySession(cookies[COOKIE_NAME]);
    if (!session?.id) {
      return res.status(401).json({ error: "No autenticado." });
    }
    const id = String(req.body?.id || "").trim();
    if (!id) return res.status(400).json({ error: "ID de API Key requerido." });
    try {
      await dbQuery(
        "UPDATE xetcore_api_keys SET revoked = TRUE WHERE id = $1 AND user_id = $2",
        [id, session.id]
      );
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error("[api/auth/apikeys-revoke]", err);
      return res.status(500).json({ error: "No se pudo revocar la API Key." });
    }
  }

  return res.status(404).json({ error: "Acción de autenticación no válida." });
}
