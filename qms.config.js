// QMS Tips — shared network configuration.
// The deployer address is supplied via the DEPLOYER_ADDRESS environment
// variable and is never stored in this project.

module.exports = {
  network: {
    name: "QMS Network",
    chainId: 19480,
    rpcUrl: "https://rpc.testnet.qms.finance",
    explorer: "https://testnet.qmsscan.io",
    currency: "QMS",
  },
  // Deployer address from the environment (never committed).
  deployer: process.env.DEPLOYER_ADDRESS || "",
  contractName: "TipJar",
};
