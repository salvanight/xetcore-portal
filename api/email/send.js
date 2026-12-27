import crypto from "node:crypto";
import { sendMail, wrapEmailHtml } from "../_email.js";

function isAuthorized(req) {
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

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { to, subject, html, text, from, replyTo } = req.body || {};
  if (!to || !subject || (!html && !text)) {
    return res.status(400).json({
      error: "Campos requeridos: to, subject y (html o text).",
    });
  }

  const finalHtml =
    html ||
    wrapEmailHtml({
      title: subject,
      bodyHtml: `<div style="white-space:pre-wrap;">${String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")}</div>`,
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
