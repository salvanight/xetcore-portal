import { escapeHtml, getAdminEmail, sendMail, wrapEmailHtml } from "./_email.js";
import { dbQuery } from "./_db.js";
import { checkGlobalRateLimit, getClientIp, validateAntiBotEmail } from "./_security.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, email, subject, message, website } = req.body || {};
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: "Todos los campos son obligatorios." });
  }

  const emailCheck = validateAntiBotEmail(email, website);
  if (!emailCheck.ok) {
    return res.status(400).json({ error: emailCheck.error });
  }

  const ip = getClientIp(req);
  const [ipRl, globalRl] = await Promise.all([
    checkGlobalRateLimit({ key: `support_ip:${ip}`, limit: 3, windowSeconds: 3600 }),
    checkGlobalRateLimit({ key: "resend_global_day", limit: 40, windowSeconds: 86400 }),
  ]);
  if (!ipRl.allowed || !globalRl.allowed) {
    return res.status(429).json({
      error: "Límite de envíos alcanzado. Intenta nuevamente más tarde.",
    });
  }

  const ticket = {
    id: `SUP-${Date.now().toString().slice(-6)}`,
    name: String(name).trim(),
    email: String(email).trim(),
    subject: String(subject).trim(),
    createdAt: new Date().toISOString(),
    status: "recibido",
  };

  await dbQuery(
    `INSERT INTO xetcore_support_tickets (id, name, email, subject, message, status)
     VALUES ($1, $2, $3, $4, $5, 'recibido')
     ON CONFLICT (id) DO NOTHING`,
    [ticket.id, ticket.name, ticket.email, ticket.subject, String(message).trim()]
  ).catch(() => {});

  const adminHtml = wrapEmailHtml({
    title: `Nuevo ticket de soporte: ${ticket.id}`,
    preheader: `${ticket.name} escribió sobre: ${ticket.subject}`,
    bodyHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="background:#0a0d0b;border:1px solid #1f2d24;border-radius:8px;margin-bottom:16px;">
        <tr><td style="color:#9ca3af;width:110px;">Ticket</td><td style="color:#22c55e;font-weight:700;">${escapeHtml(ticket.id)}</td></tr>
        <tr><td style="color:#9ca3af;">Nombre</td><td style="color:#f9fafb;">${escapeHtml(ticket.name)}</td></tr>
        <tr><td style="color:#9ca3af;">Correo</td><td style="color:#f9fafb;">${escapeHtml(ticket.email)}</td></tr>
        <tr><td style="color:#9ca3af;">Asunto</td><td style="color:#f9fafb;">${escapeHtml(ticket.subject)}</td></tr>
      </table>
      <div style="padding:14px;background:#0d120f;border-left:3px solid #22c55e;border-radius:6px;white-space:pre-wrap;color:#e5e7eb;">${escapeHtml(message)}</div>
    `,
    footerNote: "Responde directamente a este correo para contestar al solicitante.",
  });

  const userHtml = wrapEmailHtml({
    title: `Recibimos tu solicitud (${ticket.id})`,
    preheader: `Tu ticket ${ticket.id} fue registrado en XETCore.`,
    bodyHtml: `
      <p style="margin:0 0 12px 0;">Hola <strong>${escapeHtml(ticket.name)}</strong>,</p>
      <p style="margin:0 0 12px 0;">Confirmamos la recepción de tu mensaje en <strong>XETCore</strong>. Nuestro equipo revisará tu solicitud y te responderá a la brevedad.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="background:#0a0d0b;border:1px solid #1f2d24;border-radius:8px;margin:14px 0;">
        <tr><td style="color:#9ca3af;width:110px;">Ticket ID</td><td style="color:#22c55e;font-weight:700;">${escapeHtml(ticket.id)}</td></tr>
        <tr><td style="color:#9ca3af;">Asunto</td><td style="color:#f9fafb;">${escapeHtml(ticket.subject)}</td></tr>
      </table>
      <p style="margin:12px 0 0 0;color:#9ca3af;font-size:13px;">Si necesitas agregar detalles, responde directamente a este correo.</p>
    `,
  });

  const [adminResult, userResult] = await Promise.all([
    sendMail({
      to: getAdminEmail(),
      replyTo: ticket.email,
      subject: `[XETCore Soporte ${ticket.id}] ${ticket.subject}`,
      html: adminHtml,
      text: `Ticket: ${ticket.id}\nNombre: ${ticket.name}\nCorreo: ${ticket.email}\nAsunto: ${ticket.subject}\n\n${message}`,
    }),
    sendMail({
      to: ticket.email,
      replyTo: "soporte@xetcore.com",
      subject: `Confirmación de ticket ${ticket.id} — XETCore`,
      html: userHtml,
      text: `Hola ${ticket.name},\n\nRecibimos tu ticket ${ticket.id} ("${ticket.subject}").\nNuestro equipo te responderá pronto.\n\n— Equipo XETCore (https://www.xetcore.com)`,
    }),
  ]);

  return res.status(201).json({
    success: true,
    ticket,
    email: {
      adminNotified: adminResult.ok,
      userConfirmed: userResult.ok,
    },
  });
}
