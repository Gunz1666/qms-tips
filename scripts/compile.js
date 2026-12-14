// QMS Tips — compile script (solc-js, no Hardhat/Foundry needed).
// Usage: node scripts/compile.js
// Output: artifacts/TipJar.json  (abi + bytecode)

const fs = require("fs");
const path = require("path");
const solc = require("solc");

const ROOT = path.join(__dirname, "..");
const CONTRACT_PATH = path.join(ROOT, "contracts", "TipJar.sol");
const ARTIFACT_DIR = path.join(ROOT, "artifacts");

function main() {
  const source = fs.readFileSync(CONTRACT_PATH, "utf8");

  const input = {
    language: "Solidity",
    sources: { "TipJar.sol": { content: source } },
    settings: {
      optimizer: { enabled: true, runs: 200 },
      outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
    },
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));

  const errors = (output.errors || []).filter((e) => e.severity === "error");
  const warnings = (output.errors || []).filter((e) => e.severity === "warning");

  for (const w of warnings) {
    console.warn("warning:", w.formattedMessage);
  }

  if (errors.length > 0) {
    for (const e of errors) console.error("error:", e.formattedMessage);
    console.error(`\nCompile FAILED with ${errors.length} error(s).`);
    process.exit(1);
  }

  const contract = output.contracts["TipJar.sol"]["TipJar"];
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const artifact = {
    contractName: "TipJar",
    abi: contract.abi,
    bytecode: "0x" + contract.evm.bytecode.object,
  };
  fs.writeFileSync(
    path.join(ARTIFACT_DIR, "TipJar.json"),
    JSON.stringify(artifact, null, 2)
  );

  console.log("Compile OK: TipJar.sol");
  console.log(`  ABI entries : ${artifact.abi.length}`);
  console.log(`  Bytecode    : ${artifact.bytecode.length / 2 - 1} bytes`);
  console.log(`  Artifact    : artifacts/TipJar.json`);
}

main();
