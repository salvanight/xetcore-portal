export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: "Todos los campos son obligatorios." });
  }
  res.status(201).json({
    success: true,
    ticket: {
      id: `SUP-${Date.now().toString().slice(-6)}`,
      name,
      email,
      subject,
      createdAt: new Date().toISOString(),
      status: "recibido",
    },
  });
}
