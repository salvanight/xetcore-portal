import { serverlessTemplates, serverlessDeploymentCount } from "./_factoryStore.js";

export default function handler(_req, res) {
  res.status(200).json({
    factoryAddress: "0x68B1D87F95878fE05B998F19b66F4baba5De1aed",
    totalDeployments: serverlessDeploymentCount,
    templates: serverlessTemplates,
  });
}
