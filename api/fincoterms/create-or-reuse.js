import crypto from "node:crypto";
import { ethers } from "ethers";
import { dbQuery } from "../_db.js";
import { checkGlobalRateLimit, getClientIp } from "../_security.js";

const WRAPSPV_MIRROR_ABI = [
  "function anchorOtcOperation(bytes32 opCodeHash, uint8 opKind, bytes32 termsHash, uint256 ticketUsdCents, address brokerWallet, uint16 platformFeeBps, uint16 brokerFeeBps) external",
];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Optional developer API key check (x-api-key header)
  const rawApiKey = String(req.headers?.["x-api-key"] || "").trim();
  let apiKeyRecord = null;
  if (rawApiKey) {
    const keyHash = crypto.createHash("sha256").update(rawApiKey).digest("hex");
    const kRes = await dbQuery(
      "SELECT id, user_id, key_prefix FROM xetcore_api_keys WHERE key_hash = $1 AND revoked = FALSE LIMIT 1",
      [keyHash]
    ).catch(() => null);
    if (!kRes?.rows?.[0]) {
      return res.status(401).json({ error: "API Key inválida o revocada." });
    }
    apiKeyRecord = kRes.rows[0];
    await dbQuery(
      "UPDATE xetcore_api_keys SET request_count = request_count + 1, last_used_at = NOW() WHERE id = $1",
      [apiKeyRecord.id]
    ).catch(() => {});
  }

  // Gas-drain protection: 5/hr with valid API key or 2/hr per IP + max 25/day globally
  const ip = getClientIp(req);
  const rlKey = apiKeyRecord ? `fincoterm_key:${apiKeyRecord.id}` : `fincoterm_ip:${ip}`;
  const rlLimit = apiKeyRecord ? 5 : 2;
  const [ipRl, globalRl] = await Promise.all([
    checkGlobalRateLimit({ key: rlKey, limit: rlLimit, windowSeconds: 3600 }),
    checkGlobalRateLimit({ key: "fincoterm_global_day", limit: 25, windowSeconds: 86400 }),
  ]);
  if (!ipRl.allowed) {
    return res.status(429).json({
      error: apiKeyRecord
        ? "Límite de API Key alcanzado (máx. 5 despliegues/hora en testnet)."
        : "Límite alcanzado: máximo 2 despliegues Fincoterm por hora desde esta red (usa una API Key en /docs para 5/hora).",
    });
  }
  if (!globalRl.allowed) {
    return res.status(429).json({
      error: "Cuota diaria de gas del Relayer testnet alcanzada. Intenta nuevamente mañana.",
    });
  }

  const body = req.body || {};
  const guildId = String(body.guildId || "LOGISTICS").trim().toUpperCase();
  const incoterm = String(body.incoterm || "CIP").trim().toUpperCase();
  const currency = String(body.currency || "USDC").trim();
  const creatorWallet = /^0x[a-fA-F0-9]{40}$/.test(String(body.creator || ""))
    ? String(body.creator)
    : "0x96969Bc4290C8f8B86358bF17854f1e3b9E4Eba9";
  const tranchePcts =
    Array.isArray(body.tranchePcts) && body.tranchePcts.length
      ? body.tranchePcts.map(Number)
      : [100];

  const sum = tranchePcts.reduce((a, b) => a + b, 0);
  if (sum !== 100) {
    return res.status(400).json({ error: "Los tramos de pago (tranchePcts) deben sumar 100%." });
  }

  const key = `${guildId}|${incoterm}|${currency}|${tranchePcts.join(",")}|${tranchePcts.length}`;
  const templateId = "0x" + crypto.createHash("sha256").update(key).digest("hex");
  const mirrorAddr =
    process.env.XETCORE_WRAPSPV_MIRROR || "0x33ac9eEe11b94912B1ad601190B5eb1697Cc538E";
  const rpcUrl =
    process.env.POL_RPC_URL || "https://polygon-amoy-bor-rpc.publicnode.com";
  const relayerPk = process.env.XETCORE_RELAYER_PRIVATE_KEY?.trim();

  if (!relayerPk) {
    return res
      .status(503)
      .json({ error: "Relayer on-chain no configurado (XETCORE_RELAYER_PRIVATE_KEY)." });
  }

  try {
    // 1. Check / upsert persistent template in PostgreSQL
    let wasNewTemplate = false;
    const existingRes = await dbQuery(
      "SELECT template_id FROM xetcore_templates WHERE template_id = $1 LIMIT 1",
      [templateId]
    );
    if (!existingRes || existingRes.rows.length === 0) {
      wasNewTemplate = true;
      await dbQuery(
        `INSERT INTO xetcore_templates
          (template_id, guild_id, incoterm, currency, tranche_pcts, condition_count, implementation, creator, usage_count, created_at)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,1,$9)
         ON CONFLICT (template_id) DO UPDATE SET usage_count = xetcore_templates.usage_count + 1`,
        [
          templateId,
          guildId,
          incoterm,
          currency,
          JSON.stringify(tranchePcts),
          tranchePcts.length,
          mirrorAddr,
          creatorWallet,
          Math.floor(Date.now() / 1000),
        ]
      );
    } else {
      await dbQuery(
        "UPDATE xetcore_templates SET usage_count = usage_count + 1 WHERE template_id = $1",
        [templateId]
      );
    }

    // 2. Anchor REAL on-chain transaction on Polygon Amoy (WrapSPVAndOTCMirror)
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(relayerPk, provider);
    const mirror = new ethers.Contract(mirrorAddr, WRAPSPV_MIRROR_ABI, wallet);

    const opCode = `FT-${guildId.slice(0, 4)}-${Date.now()}`;
    const opCodeHash = ethers.keccak256(ethers.toUtf8Bytes(opCode));
    const termsHash = ethers.keccak256(ethers.toUtf8Bytes(`${key}|${opCode}`));

    const feeData = await provider.getFeeData();
    const basePriority = feeData.maxPriorityFeePerGas ?? ethers.parseUnits("28", "gwei");
    const baseMax = feeData.maxFeePerGas ?? ethers.parseUnits("75", "gwei");

    const tx = await mirror.anchorOtcOperation(
      opCodeHash,
      2, // WrapSPVEscrow / Fincoterm
      termsHash,
      1000000, // $10,000 default notional cents
      creatorWallet,
      50,
      0,
      {
        maxPriorityFeePerGas: (basePriority * BigInt(125)) / BigInt(100) + ethers.parseUnits("4", "gwei"),
        maxFeePerGas: (baseMax * BigInt(135)) / BigInt(100) + ethers.parseUnits("10", "gwei"),
      }
    );

    const receipt = await tx.wait(1);
    const gasUsed = Number(receipt?.gasUsed ?? 0);
    const blockNumber = receipt?.blockNumber ?? null;

    // 3. Persist instance with REAL txHash in PostgreSQL
    await dbQuery(
      `INSERT INTO xetcore_instances
        (id, template_id, guild_id, incoterm, currency, creator_wallet, instance_ref, tx_hash, block_number, gas_used, chain_id, was_new_template)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        opCode,
        templateId,
        guildId,
        incoterm,
        currency,
        creatorWallet,
        mirrorAddr,
        tx.hash,
        blockNumber,
        gasUsed,
        Number(process.env.POL_CHAIN_ID || 80002),
        wasNewTemplate,
      ]
    );

    return res.status(201).json({
      success: true,
      txHash: tx.hash,
      blockNumber,
      explorerUrl: `https://amoy.polygonscan.com/tx/${tx.hash}`,
      gasUsed,
      instance: mirrorAddr,
      templateId,
      action: wasNewTemplate ? "CREATED_NEW_TEMPLATE" : "REUSED_EXISTING_TEMPLATE",
      wasNewTemplate,
    });
  } catch (err) {
    console.error("[api/fincoterms/create-or-reuse]", err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Error desplegando Fincoterm on-chain.",
    });
  }
}
