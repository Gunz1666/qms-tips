// QMS Tips — deploy script (ethers v6, QMS network).
//
// Usage:
//   node scripts/deploy.js --dry-run     # compile check + RPC check + gas
//                                        # estimate. Sends NO transaction.
//   node scripts/deploy.js               # real deploy. Requires the deployer
//                                        # to sign: set DEPLOYER_PRIVATE_KEY
//                                        # in the environment (never commit it).
//
// The deployer address comes from DEPLOYER_ADDRESS and the signing key
// from the environment; neither is stored in this project.

const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");
const config = require("../qms.config");

const ROOT = path.join(__dirname, "..");
const ARTIFACT_PATH = path.join(ROOT, "artifacts", "TipJar.json");
const DEPLOYMENT_PATH = path.join(ROOT, "deployment.json");
const FRONTEND_CONFIG_PATH = path.join(ROOT, "frontend", "config.js");

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  if (!fs.existsSync(ARTIFACT_PATH)) {
    console.error("Artifact not found. Run: node scripts/compile.js");
    process.exit(1);
  }
  const artifact = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8"));

  const provider = new ethers.JsonRpcProvider(config.network.rpcUrl);
  const chainId = Number((await provider.getNetwork()).chainId);
  if (chainId !== config.network.chainId) {
    console.error(
      `Wrong chain: connected to chainId ${chainId}, expected ${config.network.chainId}.`
    );
    process.exit(1);
  }
  console.log(`Connected: ${config.network.name} (chainId ${chainId})`);
  console.log(`Latest block: ${await provider.getBlockNumber()}`);

  const deployerAddress = config.deployer;
  const balance = deployerAddress
    ? await provider.getBalance(deployerAddress)
    : 0n;
  if (deployerAddress) {
    console.log(`Deployer: ${deployerAddress}`);
    console.log(`Balance : ${ethers.formatEther(balance)} QMS`);
  } else {
    console.log("Deployer: set DEPLOYER_ADDRESS to check balance and sign.");
  }

  const factory = new ethers.ContractFactory(
    artifact.abi,
    artifact.bytecode,
    provider
  );
  const deployTx = await factory.getDeployTransaction();
  const gasEstimate = await provider.estimateGas({
    ...deployTx,
    from: deployerAddress || ethers.ZeroAddress,
  });
  const feeData = await provider.getFeeData();
  const gasPrice = feeData.gasPrice ?? 0n;
  const estCost = gasEstimate * gasPrice;
  console.log(`Deploy gas estimate: ${gasEstimate} units`);
  console.log(`Estimated cost     : ${ethers.formatEther(estCost)} QMS`);

  if (deployerAddress && balance < estCost) {
    console.error("Insufficient balance for deployment.");
    process.exit(1);
  }

  if (dryRun) {
    console.log("\nDry run OK: ready to deploy. No transaction was sent.");
    console.log("To deploy for real, run: node scripts/deploy.js");
    console.log("(requires DEPLOYER_PRIVATE_KEY in the environment)");
    return;
  }

  const privateKey = process.env.DEPLOYER_PRIVATE_KEY;
  if (!privateKey) {
    console.error(
      "DEPLOYER_PRIVATE_KEY is not set. Export it in the environment and retry."
    );
    process.exit(1);
  }
  const signer = new ethers.Wallet(privateKey, provider);
  if (!deployerAddress) {
    console.error("DEPLOYER_ADDRESS is not set. Export it in the environment and retry.");
    process.exit(1);
  }
  if (signer.address.toLowerCase() !== deployerAddress.toLowerCase()) {
    console.error(
      `Key mismatch: signer is ${signer.address}, expected ${deployerAddress}.`
    );
    process.exit(1);
  }

  console.log("\nDeploying TipJar...");
  const factoryWithSigner = factory.connect(signer);
  const contract = await factoryWithSigner.deploy();
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  const receipt = await contract.deploymentTransaction().wait();

  console.log(`Deployed at: ${address}`);
  console.log(`Tx hash    : ${receipt.hash}`);
  console.log(`Block      : ${receipt.blockNumber}`);
  console.log(`Explorer   : ${config.network.explorer}/address/${address}`);

  const deployment = {
    network: config.network.name,
    chainId: config.network.chainId,
    contract: config.contractName,
    address,
    deployer: deployerAddress,
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    explorerUrl: `${config.network.explorer}/address/${address}`,
    deployedAt: new Date().toISOString(),
  };
  fs.writeFileSync(DEPLOYMENT_PATH, JSON.stringify(deployment, null, 2));
  console.log(`Saved deployment info to deployment.json`);

  // Point the frontend at the live contract.
  const frontendConfig = fs.readFileSync(FRONTEND_CONFIG_PATH, "utf8");
  const updated = frontendConfig.replace(
    /contractAddress:\s*"[^"]*"/,
    `contractAddress: "${address}"`
  );
  fs.writeFileSync(FRONTEND_CONFIG_PATH, updated);
  console.log(`Updated frontend/config.js with the contract address.`);
}

main().catch((err) => {
  console.error("Deploy failed:", err.message || err);
  process.exit(1);
});
