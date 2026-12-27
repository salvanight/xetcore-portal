import crypto from "node:crypto";
import { escapeHtml, getAdminEmail, sendMail, wrapEmailHtml } from "./_email.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRawBody(req) {
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString("utf8");
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function verifySvixSignature(rawBody, headers, secret) {
  if (!secret) return true;
  const svixId = headers["svix-id"];
  const svixTimestamp = headers["svix-timestamp"];
  const svixSignature = headers["svix-signature"];
  if (!svixId || !svixTimestamp || !svixSignature) return false;

  const ts = Number(svixTimestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) {
    return false;
  }

  const secretBytes = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const signedPayload = `${svixId}.${svixTimestamp}.${rawBody}`;
  const expected = crypto
    .createHmac("sha256", secretBytes)
    .update(signedPayload)
    .digest("base64");

  const candidates = String(svixSignature)
    .split(" ")
    .map((part) => part.split(",")[1])
    .filter(Boolean);

  const expectedBuf = Buffer.from(expected, "utf8");
  return candidates.some((sig) => {
    const sigBuf = Buffer.from(sig, "utf8");
    return sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);
  });
}

function isSendAuthorized(req) {
  const expected = process.env.EMAIL_API_KEY;
  if (!expected) return false;

  const authHeader = String(req.headers.authorization || "");
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const token = bearer || String(req.headers["x-email-api-key"] || "").trim();
  if (!token) return false;

  const a = Buffer.from(token, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function fetchReceivedEmail(emailId) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !emailId) return null;

  const response = await fetch(
    `https://api.resend.com/emails/receiving/${encodeURIComponent(emailId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) return null;
  return response.json();
}

async function handleInbound(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({
      status: "ready",
      service: "xetcore-inbound-email",
      webhookEvent: "email.received",
      configured: Boolean(process.env.RESEND_API_KEY),
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rawBody = await readRawBody(req);
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;

  if (webhookSecret && !verifySvixSignature(rawBody, req.headers, webhookSecret)) {
    return res.status(401).json({ error: "Invalid webhook signature" });
  }

  let event;
  try {
    event = JSON.parse(rawBody || "{}");
  } catch {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }

  if (event.type !== "email.received") {
    return res.status(200).json({ ok: true, ignored: true, type: event.type || "unknown" });
  }

  const data = event.data || {};
  const emailId = data.email_id || data.id;
  const from = data.from || "desconocido@desconocido";
  const toList = Array.isArray(data.to) ? data.to : data.to ? [data.to] : ["inbox@xetcore.com"];
  const subject = data.subject || "(Sin asunto)";

  const received = await fetchReceivedEmail(emailId);
  const receivedHeaders = received?.headers || {};
  const isAlreadyForwarded = Object.keys(receivedHeaders).some(
    (k) => k.toLowerCase() === "x-xetcore-forwarded"
  );

  if (isAlreadyForwarded) {
    return res.status(200).json({ ok: true, skipped: "loop-prevention" });
  }

  const originalHtml = received?.html || "";
  const originalText = received?.text || "(El mensaje no contiene cuerpo de texto)";
  const attachments = Array.isArray(received?.attachments)
    ? received.attachments
    : Array.isArray(data.attachments)
      ? data.attachments
      : [];

  const attachmentNote =
    attachments.length > 0
      ? `<div style="margin-top:14px;padding:10px 12px;background:#0a0d0b;border:1px solid #1f2d24;border-radius:8px;font-size:12px;color:#9ca3af;">
          <strong style="color:#f9fafb;">Adjuntos (${attachments.length}):</strong>
          ${attachments.map((a) => escapeHtml(a.filename || a.name || "archivo")).join(", ")}
        </div>`
      : "";

  const forwardedHtml = wrapEmailHtml({
    title: subject,
    preheader: `Correo entrante de ${from} para ${toList.join(", ")}`,
    bodyHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="background:#0a0d0b;border:1px solid #1f2d24;border-radius:8px;margin-bottom:16px;font-size:13px;">
        <tr><td style="color:#9ca3af;width:90px;">De</td><td style="color:#f9fafb;">${escapeHtml(from)}</td></tr>
        <tr><td style="color:#9ca3af;">Para</td><td style="color:#22c55e;">${escapeHtml(toList.join(", "))}</td></tr>
        <tr><td style="color:#9ca3af;">Fecha</td><td style="color:#d1d5db;">${escapeHtml(data.created_at || new Date().toISOString())}</td></tr>
      </table>
      <div style="background:#ffffff;color:#111827;padding:16px;border-radius:8px;overflow-x:auto;">
        ${originalHtml || `<pre style="margin:0;white-space:pre-wrap;font-family:inherit;">${escapeHtml(originalText)}</pre>`}
      </div>
      ${attachmentNote}
    `,
    footerNote:
      "Al hacer clic en Responder desde Gmail, tu respuesta irá directamente al remitente original.",
  });

  const forwardResult = await sendMail({
    to: getAdminEmail(),
    replyTo: from,
    subject: `[XETCore → ${toList[0]}] ${subject}`,
    html: forwardedHtml,
    text: `De: ${from}\nPara: ${toList.join(", ")}\nAsunto: ${subject}\n\n${originalText}`,
    headers: {
      "X-Xetcore-Forwarded": "true",
      ...(emailId ? { "X-Xetcore-Original-Id": String(emailId) } : {}),
    },
  });

  if (!forwardResult.ok) {
    return res.status(502).json({ ok: false, error: forwardResult.error });
  }

  return res.status(200).json({
    ok: true,
    forwardedId: forwardResult.id,
    forwardedTo: getAdminEmail(),
  });
}

async function handleSend(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!isSendAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const rawBody = await readRawBody(req);
  let body;
  try {
    body = JSON.parse(rawBody || "{}");
  } catch {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }

  const { to, subject, html, text, from, replyTo } = body;
  if (!to || !subject || (!html && !text)) {
    return res.status(400).json({
      error: "Campos requeridos: to, subject y (html o text).",
    });
  }

  const finalHtml =
    html ||
    wrapEmailHtml({
      title: subject,
      bodyHtml: `<div style="white-space:pre-wrap;">${escapeHtml(text)}</div>`,
    });

  const result = await sendMail({
    to,
    subject,
    html: finalHtml,
    text,
    from,
    replyTo: replyTo || "soporte@xetcore.com",
  });

  if (!result.ok) {
    return res.status(502).json({ success: false, error: result.error });
  }

  return res.status(200).json({
    success: true,
    id: result.id,
    from: result.from,
    usedFallbackFrom: Boolean(result.usedFallbackFrom),
  });
}

export default async function handler(req, res) {
  const action = String(req.query?.action || "").toLowerCase();
  if (action === "send") {
    return handleSend(req, res);
  }
  return handleInbound(req, res);
}
