// QMS Tips — sync the frontend ABI from the compiled artifact.
// Usage: node scripts/sync-frontend-abi.js
// Reads artifacts/TipJar.json and rewrites the `abi: [...]` field in
// frontend/config.js. The contract address is left untouched.

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const ARTIFACT_PATH = path.join(ROOT, "artifacts", "TipJar.json");
const FRONTEND_CONFIG_PATH = path.join(ROOT, "frontend", "config.js");

function main() {
  if (!fs.existsSync(ARTIFACT_PATH)) {
    console.error("Artifact not found. Run: node scripts/compile.js");
    process.exit(1);
  }
  const artifact = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8"));
  const config = fs.readFileSync(FRONTEND_CONFIG_PATH, "utf8");
  const abiJson = JSON.stringify(artifact.abi);
  const updated = config.replace(/abi:\s*\[.*?\],\n\};/s, `abi: ${abiJson},\n};`);
  if (updated === config) {
    console.error("Could not find the abi field in frontend/config.js.");
    process.exit(1);
  }
  fs.writeFileSync(FRONTEND_CONFIG_PATH, updated);
  console.log(`Synced frontend ABI: ${artifact.abi.length} entries.`);
}

main();
