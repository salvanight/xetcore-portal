import { escapeHtml, getAdminEmail, sendMail, wrapEmailHtml } from "../_email.js";
import { dbQuery } from "../_db.js";
import { checkGlobalRateLimit, getClientIp, validateAntiBotEmail } from "../_security.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, website } = req.body || {};
  const emailCheck = validateAntiBotEmail(email, website);
  if (!emailCheck.ok) {
    return res.status(400).json({ error: emailCheck.error });
  }

  const ip = getClientIp(req);
  const [ipRl, globalRl] = await Promise.all([
    checkGlobalRateLimit({ key: `sub_ip:${ip}`, limit: 3, windowSeconds: 3600 }),
    checkGlobalRateLimit({ key: "resend_global_day", limit: 40, windowSeconds: 86400 }),
  ]);
  if (!ipRl.allowed || !globalRl.allowed) {
    return res.status(429).json({
      error: "Límite de suscripciones alcanzado. Intenta más tarde.",
    });
  }

  const cleanEmail = emailCheck.cleanEmail;

  await dbQuery(
    `INSERT INTO xetcore_subscribers (email, source) VALUES ($1, 'blog') ON CONFLICT (email) DO NOTHING`,
    [cleanEmail]
  ).catch(() => {});

  const welcomeHtml = wrapEmailHtml({
    title: "Bienvenido al boletín de XETCore",
    preheader: "Suscripción confirmada a las novedades de Fincoterm, Dual-L3 y comercio exterior.",
    bodyHtml: `
      <p style="margin:0 0 12px 0;">Gracias por suscribirte al boletín oficial de <strong>XETCore</strong>.</p>
      <p style="margin:0 0 12px 0;">Recibirás actualizaciones clave sobre contratos Fincoterm, infraestructura Arbitrum / Polygon, liquidez XET y comercio exterior global.</p>
      <p style="margin:16px 0 0 0;">
        <a href="https://www.xetcore.com/blog" style="display:inline-block;padding:10px 18px;background:#22c55e;color:#052e16;font-weight:700;text-decoration:none;border-radius:8px;">Explorar el Blog de XETCore</a>
      </p>
    `,
    footerNote: "Si tienes dudas, responde a este correo o escribe a hola@xetcore.com.",
  });

  const adminHtml = wrapEmailHtml({
    title: "Nuevo suscriptor en XETCore Blog",
    bodyHtml: `
      <p style="margin:0;">Se registró un nuevo correo en el boletín de <strong>www.xetcore.com</strong>:</p>
      <p style="margin:12px 0 0 0;padding:12px;background:#0a0d0b;border:1px solid #1f2d24;border-radius:8px;color:#22c55e;font-weight:700;">${escapeHtml(cleanEmail)}</p>
    `,
  });

  const [welcomeRes, adminRes] = await Promise.all([
    sendMail({
      to: cleanEmail,
      replyTo: "hola@xetcore.com",
      subject: "Suscripción confirmada — XETCore",
      html: welcomeHtml,
      text: "Gracias por suscribirte al boletín de XETCore. Visita https://www.xetcore.com/blog para las últimas actualizaciones.",
    }),
    sendMail({
      to: getAdminEmail(),
      subject: `[XETCore Newsletter] Nuevo suscriptor: ${cleanEmail}`,
      html: adminHtml,
      text: `Nuevo suscriptor al boletín de XETCore: ${cleanEmail}`,
    }),
  ]);

  return res.status(200).json({
    success: true,
    message: "Suscripción confirmada al boletín de XETCore.",
    email: {
      welcomeSent: welcomeRes.ok,
      adminNotified: adminRes.ok,
    },
  });
}
