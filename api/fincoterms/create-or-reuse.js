import crypto from "node:crypto";
import { serverlessTemplates, incrementDeployments } from "../_factoryStore.js";

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = req.body || {};
  const guildId = String(body.guildId || "LOGISTICS");
  const incoterm = String(body.incoterm || "CIP");
  const currency = String(body.currency || "USDC.e");
  const tranchePcts = Array.isArray(body.tranchePcts) && body.tranchePcts.length ? body.tranchePcts.map(Number) : [100];

  const sum = tranchePcts.reduce((a, b) => a + b, 0);
  if (sum !== 100) {
    return res.status(400).json({ error: "Los tramos de pago (tranchePcts) deben sumar 100%." });
  }

  const key = `${guildId}|${incoterm}|${currency}|${tranchePcts.join(",")}|${tranchePcts.length}`;
  const computedId = "0x" + crypto.createHash("sha256").update(key).digest("hex");

  let existing = serverlessTemplates.find(
    (t) =>
      t.guildId === guildId &&
      t.incoterm === incoterm &&
      t.currency === currency &&
      t.tranchePcts.join(",") === tranchePcts.join(",")
  );

  let wasNewTemplate = false;
  if (!existing) {
    wasNewTemplate = true;
    existing = {
      templateId: computedId,
      guildId,
      incoterm,
      currency,
      tranchePcts,
      conditionCount: tranchePcts.length,
      implementation: "0x5E3d0fdE6f793B3115A9E7f5EBC195bbeeD35d6C",
      creator: "0x96969Bc4290C8f8B86358bF17854f1e3b9E4Eba9",
      createdAt: Math.floor(Date.now() / 1000),
      usageCount: 1,
    };
    serverlessTemplates.unshift(existing);
  } else {
    existing.usageCount += 1;
  }

  incrementDeployments();
  const instance = "0x" + crypto.randomBytes(20).toString("hex");
  const txHash = "0x" + crypto.randomBytes(32).toString("hex");

  res.status(201).json({
    success: true,
    txHash,
    gasUsed: wasNewTemplate ? 1261783 : 978496,
    instance,
    templateId: existing.templateId,
    action: wasNewTemplate ? "CREATED_NEW_TEMPLATE" : "REUSED_EXISTING_TEMPLATE",
    wasNewTemplate,
  });
}
