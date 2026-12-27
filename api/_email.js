import { Resend } from "resend";

const DEFAULT_ADMIN_EMAIL = "zero.simentech@gmail.com";
const DEFAULT_FROM_EMAIL = "XETCore <soporte@xetcore.com>";
const FALLBACK_FROM_EMAIL = "XETCore <soporte@ubicated.com>";

let cachedResend = null;

export function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  if (!cachedResend) {
    cachedResend = new Resend(apiKey);
  }
  return cachedResend;
}

export function getAdminEmail() {
  return (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim();
}

export function getFromEmail(customFrom) {
  if (customFrom && typeof customFrom === "string") {
    const trimmed = customFrom.trim();
    if (/@(xetcore\.com|ubicated\.com)\b/i.test(trimmed)) {
      return trimmed;
    }
  }
  return (process.env.FROM_EMAIL || DEFAULT_FROM_EMAIL).trim();
}

export function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function wrapEmailHtml({ title, preheader = "", bodyHtml, footerNote = "" }) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#0a0d0b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e5e7eb;">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>` : ""}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0a0d0b;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#111613;border:1px solid #1f2d24;border-radius:14px;overflow:hidden;">
          <tr>
            <td style="padding:20px 24px;border-bottom:1px solid #1f2d24;background:#0d120f;">
              <span style="display:inline-block;font-size:18px;font-weight:800;letter-spacing:0.06em;color:#22c55e;">XETCORE</span>
              <span style="display:inline-block;margin-left:10px;font-size:12px;color:#9ca3af;">Fincoterm &amp; Dual-L3 Ecosystem</span>
            </td>
          </tr>
          <tr>
            <td style="padding:24px;">
              <h1 style="margin:0 0 14px 0;font-size:20px;line-height:1.35;color:#f9fafb;">${escapeHtml(title)}</h1>
              <div style="font-size:14px;line-height:1.6;color:#d1d5db;">
                ${bodyHtml}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px;border-top:1px solid #1f2d24;background:#0d120f;font-size:12px;color:#6b7280;">
              ${footerNote ? `<div style="margin-bottom:6px;">${footerNote}</div>` : ""}
              <div>XETCore · <a href="https://www.xetcore.com" style="color:#22c55e;text-decoration:none;">www.xetcore.com</a></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function isDomainNotVerifiedError(err) {
  const msg = String(err?.message || err?.name || "").toLowerCase();
  return (
    msg.includes("domain is not verified") ||
    msg.includes("not verified") ||
    err?.statusCode === 403
  );
}

export async function sendMail({ to, subject, html, text, replyTo, from, headers }) {
  const resend = getResendClient();
  if (!resend) {
    return { ok: false, skipped: true, error: "RESEND_API_KEY not configured" };
  }

  const primaryFrom = getFromEmail(from);
  const payload = {
    from: primaryFrom,
    to: Array.isArray(to) ? to : [to],
    subject,
    ...(html ? { html } : {}),
    ...(text ? { text } : {}),
    ...(replyTo ? { replyTo } : {}),
    ...(headers ? { headers } : {}),
  };

  try {
    const { data, error } = await resend.emails.send(payload);
    if (!error && data?.id) {
      return { ok: true, id: data.id, from: primaryFrom };
    }

    if (error && isDomainNotVerifiedError(error) && primaryFrom !== FALLBACK_FROM_EMAIL) {
      const retryPayload = { ...payload, from: FALLBACK_FROM_EMAIL };
      const retry = await resend.emails.send(retryPayload);
      if (!retry.error && retry.data?.id) {
        return {
          ok: true,
          id: retry.data.id,
          from: FALLBACK_FROM_EMAIL,
          usedFallbackFrom: true,
        };
      }
      return { ok: false, error: retry.error?.message || error.message };
    }

    return { ok: false, error: error?.message || "Unknown Resend error" };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}
