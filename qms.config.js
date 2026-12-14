// QMS Tips — shared network + deployer configuration.
// The deployer/owner is Jonweek's own wallet (the same address used for the
// QMS faucet claims). Its private key is held by Jonweek himself and is NEVER
// stored in this project. Deployment requires Jonweek to sign.

module.exports = {
  network: {
    name: "QMS Testnet",
    chainId: 19480,
    rpcUrl: "https://rpc.testnet.qms.finance",
    explorer: "https://testnet.qmsscan.io",
    currency: "QMS",
  },
  // Deployer / contract owner (public address only — no private key here).
  deployer: "0x9C6b0A226BE7c50D2251C8F6E1B300bA39E4Fe2B",
  contractName: "TipJar",
};
