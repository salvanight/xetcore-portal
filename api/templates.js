import { dbQuery } from "./_db.js";
import { serverlessTemplates, serverlessDeploymentCount } from "./_factoryStore.js";

export default async function handler(_req, res) {
  const factoryAddress =
    process.env.XETCORE_WRAPSPV_MIRROR || "0x33ac9eEe11b94912B1ad601190B5eb1697Cc538E";

  try {
    const [tplRes, instCountRes, recentInstRes] = await Promise.all([
      dbQuery(
        `SELECT template_id, guild_id, incoterm, currency, tranche_pcts, condition_count, implementation, creator, usage_count, created_at
         FROM xetcore_templates
         ORDER BY usage_count DESC, created_at DESC`
      ),
      dbQuery("SELECT COUNT(*)::int AS c FROM xetcore_instances"),
      dbQuery(
        `SELECT id, template_id, guild_id, incoterm, currency, creator_wallet, instance_ref, tx_hash, block_number, gas_used, chain_id, was_new_template, created_at
         FROM xetcore_instances
         ORDER BY created_at DESC
         LIMIT 20`
      ),
    ]);

    if (tplRes) {
      const templates = tplRes.rows.map((r) => ({
        templateId: r.template_id,
        guildId: r.guild_id,
        incoterm: r.incoterm,
        currency: r.currency,
        tranchePcts: Array.isArray(r.tranche_pcts) ? r.tranche_pcts : [100],
        conditionCount: r.condition_count,
        implementation: r.implementation,
        creator: r.creator,
        createdAt: Number(r.created_at),
        usageCount: r.usage_count,
      }));
      const recentInstances = (recentInstRes?.rows || []).map((r) => ({
        id: r.id,
        templateId: r.template_id,
        guildId: r.guild_id,
        incoterm: r.incoterm,
        currency: r.currency,
        creatorWallet: r.creator_wallet,
        instanceRef: r.instance_ref,
        txHash: r.tx_hash,
        blockNumber: r.block_number,
        gasUsed: r.gas_used,
        chainId: r.chain_id,
        wasNewTemplate: r.was_new_template,
        createdAt: r.created_at,
      }));
      const onChainInstanceCount = instCountRes?.rows[0]?.c ?? 0;

      return res.status(200).json({
        factoryAddress,
        network: "Polygon Amoy Testnet (80002)",
        totalDeployments: onChainInstanceCount,
        onChainInstanceCount,
        templateCatalogCount: templates.length,
        templates,
        recentInstances,
      });
    }
  } catch (err) {
    console.error("[api/templates]", err);
  }

  return res.status(200).json({
    factoryAddress,
    network: "Polygon Amoy Testnet (80002)",
    totalDeployments: 0,
    onChainInstanceCount: 0,
    templateCatalogCount: serverlessTemplates.length,
    templates: serverlessTemplates,
    recentInstances: [],
  });
}
