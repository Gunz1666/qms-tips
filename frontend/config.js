// QMS Tips — frontend configuration.
// contractAddress is filled in automatically by scripts/deploy.js after deployment.
// Until then it stays "TO_BE_DEPLOYED" and the page shows "Not deployed yet".
const QMS_TIPS = {
  networkName: "QMS Testnet",
  chainId: 19480,
  rpcUrl: "https://rpc.testnet.qms.finance",
  explorer: "https://testnet.qmsscan.io",
  // Contract owner / deployer (Jonweek's wallet, public address only).
  owner: "0x9C6b0A226BE7c50D2251C8F6E1B300bA39E4Fe2B",
  contractAddress: "0x98a7EcC659c3082F25D79411d2c548220f630365", // Deployed 9 Dec 2026 22:26 WIB, TX 0x953d47d37e91b8be84f5d363c5920e4d77adf6eff131daea556610f407e52f28
  // QWAP — AMM DEX on QMS Testnet 2 (Uniswap V2 style). Verified via RPC.
  // Do NOT use the old Testnet 1 router (0x93AF...) — obsolete since the
  // 2 Dec 2026 reset. Note: this router does NOT expose WETH() (the call
  // reverts); WQMS is hardcoded below instead.
  qwap: {
    router: "0x59Ca63b6C1e0B42377edB27d93AA9c1a211f1cb1",
    factory: "0x2654735749D263ae355565a448d75c7D4184646b",
    wqms: "0x9AA510295aC664A3d5A3182a3eFe959DE2B12c34",
    tokens: {
      QMS: { symbol: "QMS", address: null, decimals: 18, native: true },
      USDC: { symbol: "USDC", address: "0xDd4D61DF875cc613E1372c78827a5F4C2741bf11", decimals: 6, native: false },
      USDT: { symbol: "USDT", address: "0x5d1386fc130143f92511bc2d18124d3e414ed429", decimals: 6, native: false }
    },
    // Minimal Uniswap V2 router ABI (only what the Swap tab uses).
    routerAbi: [
      "function getAmountsOut(uint amountIn, address[] memory path) view returns (uint[] memory amounts)",
      "function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) payable returns (uint[] memory amounts)",
      "function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) returns (uint[] memory amounts)",
      "function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) returns (uint[] memory amounts)"
    ],
    erc20Abi: [
      "function allowance(address owner, address spender) view returns (uint256)",
      "function approve(address spender, uint256 amount) returns (bool)",
      "function balanceOf(address account) view returns (uint256)"
    ]
  },
  abi: [{"inputs":[],"stateMutability":"nonpayable","type":"constructor"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"creator","type":"address"},{"indexed":false,"internalType":"string","name":"name","type":"string"}],"name":"CreatorRegistered","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"sender","type":"address"},{"indexed":true,"internalType":"address","name":"recipient","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount","type":"uint256"},{"indexed":false,"internalType":"string","name":"message","type":"string"},{"indexed":false,"internalType":"uint256","name":"timestamp","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"yaps","type":"uint256"}],"name":"Tipped","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"owner","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"timestamp","type":"uint256"}],"name":"Withdrawn","type":"event"},{"inputs":[],"name":"YAP_UNIT","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"string","name":"","type":"string"}],"name":"creatorOf","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"creatorStats","outputs":[{"internalType":"uint256","name":"totalTipped","type":"uint256"},{"internalType":"uint256","name":"tipCount","type":"uint256"},{"internalType":"uint256","name":"yaps","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"index","type":"uint256"}],"name":"getCreatorAt","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"getCreatorCount","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"creator","type":"address"}],"name":"getCreatorStats","outputs":[{"components":[{"internalType":"uint256","name":"totalTipped","type":"uint256"},{"internalType":"uint256","name":"tipCount","type":"uint256"},{"internalType":"uint256","name":"yaps","type":"uint256"}],"internalType":"struct TipJar.CreatorStats","name":"","type":"tuple"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"getCreators","outputs":[{"internalType":"address[]","name":"","type":"address[]"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"getTipCount","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"getTips","outputs":[{"components":[{"internalType":"address","name":"sender","type":"address"},{"internalType":"address","name":"recipient","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"},{"internalType":"string","name":"message","type":"string"},{"internalType":"uint256","name":"timestamp","type":"uint256"}],"internalType":"struct TipJar.Tip[]","name":"","type":"tuple[]"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"recipient","type":"address"}],"name":"getTipsFor","outputs":[{"components":[{"internalType":"address","name":"sender","type":"address"},{"internalType":"address","name":"recipient","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"},{"internalType":"string","name":"message","type":"string"},{"internalType":"uint256","name":"timestamp","type":"uint256"}],"internalType":"struct TipJar.Tip[]","name":"","type":"tuple[]"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"nameOf","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"owner","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"string","name":"name","type":"string"}],"name":"registerCreator","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"string","name":"name","type":"string"}],"name":"resolveCreator","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"string","name":"message","type":"string"}],"name":"tip","outputs":[],"stateMutability":"payable","type":"function"},{"inputs":[{"internalType":"string","name":"name","type":"string"},{"internalType":"string","name":"message","type":"string"}],"name":"tipCreator","outputs":[],"stateMutability":"payable","type":"function"},{"inputs":[],"name":"totalYaps","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"withdraw","outputs":[],"stateMutability":"nonpayable","type":"function"},{"stateMutability":"payable","type":"receive"}],
};
