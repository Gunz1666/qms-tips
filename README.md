# QMS Tips ☕

**On-chain tip jar for creators on QMS — tip by name, not by address. With creator leaderboards, swaps, and prices.**

QMS Tips is a simple Payments dApp: anyone can send a tip with a message, and
every tip is stored on-chain forever. Creators claim a short handle
(e.g. `kreator`) and get a shareable public tip page (`?creator=kreator`),
so supporters never have to paste a raw wallet address.

On top of the jar it adds **Kaito-style InfoFi**: every tip earns the
recipient **Yap points** (1 Yap per 0.1 QMS), a **leaderboard** ranked by
Yaps, and **mindshare** — each creator's share of all tips. The difference
from Kaito: Yaps here come only from tips sent inside this
platform, never from posting on X (see
[Kaito-style InfoFi on QMS Tips](#kaito-style-infofi-on-qms-tips)).

It also trades: a **Swap** tab (QWAP AMM), an honest **Bridge** tab
(coming soon — no official QMS bridge exists yet), and a **Prices** tab
(CoinGecko majors + the QMS price quoted from QWAP).

Built for the **QMS Builder Program, Cohort 2** (Payments category).

## Features

- Creator tip pages: claim a short handle and share a public tip page.
- On-chain tips with messages, Yap points, leaderboard, and mindshare.
- Swap, Bridge, and Prices tabs in the frontend.

## Status

**Deployed on the QMS network — 9 Dec 2026.**

| Item | Value |
| --- | --- |
| Network | QMS network |
| Chain ID | 19480 |
| Contract | `0x98a7EcC659c3082F25D79411d2c548220f630365` |
| Deploy TX | `0x953d47d37e91b8be84f5d363c5920e4d77adf6eff131daea556610f407e52f28` |

## How it works

### Tips & creator names

- **`tip(message)`** — send QMS with an optional message to the jar.
- **`tipCreator(name, message)`** — send a tip to a creator by handle.
- **`registerCreator(name)`** — claim a unique handle (3–32 chars,
  lowercase letters, digits, `-`, `_`, starting with a letter). One handle
  per wallet; changing it frees the old one.
- **`resolveCreator(name)` / `creatorOf(name)`** — look a handle up on-chain.
- **`getTips()` / `getTipsFor(address)` / `getTipCount()`** — read tips.
- **`withdraw()`** — owner only; withdraws the full jar balance.
- Plain transfers to the contract are accepted as tips with an empty message.

The frontend (`frontend/`) is a static page (HTML + JS, ethers v6 via CDN):
connect with MetaMask, switch to the QMS network, send a tip, browse all tips,
claim a handle, and open any creator's public page via `?creator=<handle>`.
It reads tips without a wallet connected.

### Yap points, leaderboard & mindshare (Kaito-style InfoFi)

Every tip earns Yap points for its recipient, recorded on-chain:

- **Formula: `yaps = tipAmount / 0.1 QMS`** (integer division; `YAP_UNIT = 0.1 ether` in the contract).
  0.5 QMS → 5 Yap, 1 QMS → 10 Yap, 2.5 QMS → 25 Yap.
- **Minimum: tips below 0.1 QMS earn 0 Yap.** Dust tips are still accepted
  as tips, but they carry no reputation weight — spamming micro-tips buys
  nothing on the leaderboard.
- **Stored per creator:** `creatorStats(address)` → `totalTipped`,
  `tipCount`, `yaps`; plus `totalYaps` for the whole contract and the
  `Tipped` event, which now carries the `yaps` earned by that tip.
- **Leaderboard tab:** the frontend reads all tips from the contract and
  ranks creators by Yaps (ties broken by total tipped), with filters for
  the last **7 days / 30 days / all time** using each tip's stored
  timestamp. No off-chain database — the chain is the source of truth.
- **Mindshare:** for the selected period, each creator's mindshare is
  `creator's total tips / all tips in the period`, shown as a % with a bar.
  It measures attention the same way Kaito's mindshare measures share of
  crypto conversation — except here the underlying signal is tips actually
  sent on-chain, not likes or posts.

### Swap, Bridge & Prices

- **Swap tab:** swaps tokens (QMS ↔ USDC ↔ USDT) through the QWAP
  AMM router on QMS, from the user's own wallet. See
  [Swap & Bridge](#swap--bridge).
- **Bridge tab:** honest "Coming Soon" — no official QMS bridge exists yet.
- **Prices tab:** major crypto prices from CoinGecko plus the QMS
  price quoted from QWAP. See [Prices](#prices).

## Why QMS

- **EVM-compatible** — standard Solidity and tooling; the whole project is
  plain `solc` + `ethers`, no custom stack.
- **Proof-of-useful-work** — QMS directs mining toward real optimisation
  problems instead of wasted hashing, and a job marketplace for clients is
  coming. A payments app that many small creators use is exactly the kind
  of everyday activity a useful-work chain should carry.
- **Post-quantum ready** — QMS is built around post-quantum finality and
  smart accounts (ERC-4337). Creator wallets are long-lived identities,
  so PQ-safe accounts matter to them more than to anyone. ERC-4337
  support is on our 90-day roadmap.
- **Early builder ecosystem** — a young network where early builders
  can still shape the everyday apps creators will use.

## Where QMS Tips fits in the QMS ecosystem

QMS Builder Program Cohort 1 already picked 6 teams across AI agents,
multisig infrastructure, intent-based DEX + naming systems, payments,
lending, and wallets. The projects we build on and alongside:

| Project | What it is | Relation to QMS Tips |
| --- | --- | --- |
| **QWAP** | AMM DEX on QMS (swap + liquidity pools) | Future: let tippers pay in a stablecoin, swapped to QMS via QWAP |
| **QMSPAD** | First post-quantum launchpad on QMS | Fellow Cohort 1 builder; different category |
| **Quantara** (usequantara.com) | Token factory + launchpad: fixed-price / Fair Launch sales, claim/refund, vesting, treasury, public launch pages | Inspiration for our public per-creator tip pages; different category |
| **QMS Tips** | **Payments / creator tips** | The missing piece: the simplest way for a creator to get paid on QMS |

QMS Tips does not compete with the DEX or the launchpads — it gives
everyday creators a reason to hold and receive QMS, and it routes
attention toward QWAP (stablecoin tips) and the launchpads (creators who
later launch a token).

## Kaito-style InfoFi on QMS Tips

Kaito invented InfoFi: **Yaps** — points for posting quality crypto
content on X, scored by AI on quality and engagement from "smart
followers" — and **mindshare**, a project's share of crypto conversation.
Projects funded leaderboards and top yappers shared the rewards.

QMS Tips brings that model on-chain, with one deliberate difference that
comes straight from Kaito's own history:

**The lesson of 15 January 2026.** Kaito shut Yaps down on 15 Jan 2026
because X banned applications that pay people to post — the model had
become an AI-spam machine. Kaito pivoted to **Kaito Studio**: a curated
marketplace where brands hire creators for agreed work, instead of
automatic points for posting.

**So QMS Tips never rewards posting on X.** Yap points here are earned
only one way: someone sends the creator QMS as a tip inside this
platform. That makes the signal unforgeable in the ways Kaito's was not:

| Kaito Yaps (shut down) | QMS Tips Yaps |
| --- | --- |
| Earned by posting on X | Earned only by receiving a tip on-chain |
| Gamed with AI spam, engagement farming | Every Yap is backed by 0.1 QMS actually tipped on-chain |
| Scored by an opaque AI on "quality" | Scored by a public formula: `yaps = tip / 0.1 QMS` |
| Platform risk: X banned pay-to-post | No X dependency at all; rewards happen on QMS |

Mindshare works the same way: it is a share of *tips*, not a share of
*posts*. A creator with 40% mindshare received 40% of all tipped value
in that period — attention measured on-chain, not noise.

### Sponsored leaderboards (design for v1 — documented, not yet built)

Ecosystem projects should be able to fund a reward pool for a leaderboard
of creators around their project — the way Kaito projects funded Yap
leaderboards — but under the same rule: rewards pay for activity **on
this platform**, never for posting on X.

Designed data model (to be implemented in a later contract version):

```solidity
struct SponsorPool {
    address sponsor;        // project funding the pool
    string projectName;     // e.g. "QWAP"
    uint256 rewardPool;     // QMS funded up front by the sponsor
    uint256 startTime;      // leaderboard window start
    uint256 endTime;        // leaderboard window end
    bool active;
}
mapping(uint256 => SponsorPool) sponsorPools;
mapping(uint256 => mapping(address => uint256)) poolYaps; // Yaps per creator per pool
```

Rules of the design: the sponsor funds the pool up front in QMS; at
`endTime` the pool is split pro-rata by each creator's Yap points earned
inside the window; unclaimed leftovers return to the sponsor. Only
on-platform tips (and, later, content published inside QMS Tips) count
toward pool Yaps — nothing posted on X ever counts.

## Swap & Bridge

### Swap (live, via QWAP)

The Swap tab trades tokens through the **QWAP AMM router on QMS**:

| Item | Address |
| --- | --- |
| Router | `0x59Ca63b6C1e0B42377edB27d93AA9c1a211f1cb1` |
| Factory | `0x2654735749D263ae355565a448d75c7D4184646b` |
| WQMS | `0x9AA510295aC664A3d5A3182a3eFe959DE2B12c34` |
| USDC (6 decimals) | `0xDd4D61DF875cc613E1372c78827a5F4C2741bf11` |
| USDT (6 decimals) | `0x5d1386fc130143f92511bc2d18124d3e414ed429` |

Pairs live on QWAP: QMS↔USDC, QMS↔USDT (188 pairs on the factory at last
check). Flow: pick tokens → quote from the router (`getAmountsOut`, read-only)
→ see the rate, expected output and minimum received at your slippage
tolerance → approve the token if needed → confirm the swap from your own
wallet. One quirk found during testing: this
router does not expose `WETH()`, so the frontend hardcodes the WQMS
address instead of calling it.

**Tipping in stablecoin:** swap USDC/USDT → QMS in the Swap tab first,
then send the QMS as a tip in the Tips tab (to a creator by name, or to
the jar). The reverse works too — swap tipped QMS into a stablecoin.

Verified read-only quotes (9 Dec 2026, block 80380): 1 QMS → 0.496901
USDC, 1 QMS → 0.496306 USDT, 1 USDC → 2.0004 QMS, 10 USDC → 9.927424
USDT. No swap transaction was sent during testing.

### Bridge (coming soon — honestly)

There is **no official QMS bridge** to other chains. QMS documents
bridging as a future application category. Never send real funds to
this network. The Bridge
tab says exactly that: no bridge address is invented, no bridge is
claimed to work. Roadmap: integrate the official QMS bridge (or an
audited third-party one) when it exists, so creators can move tipped
value in and out.

## Prices

The Prices tab has two read-only sources, no API key needed:

1. **Major cryptos via CoinGecko's free public API** — BTC, ETH, SOL,
   BNB, XRP, DOGE in USD with 24h change, refreshed every 60 seconds
   and on open, plus a manual refresh button. If the fetch fails, the
   page says so plainly and shows nothing rather than inventing numbers;
   a coin missing from the response shows as "unavailable". Prices are
   never hardcoded.
2. **QMS price from QWAP, on-chain** — the tab quotes 1 QMS → USDC
   and 1 QMS → USDT from the QWAP router and labels it clearly as an
   **indicative quote, not a market price**. At last check: 1 QMS ≈ $0.497.

The tip form also shows the USD value of the amount being typed, using
the QWAP quote, labelled as an indicative estimate.

## Project layout

```
qms-tips/
├── contracts/TipJar.sol     # Tip jar + creator-name registry + Yap points
├── scripts/
│   ├── compile.js           # solc-js compile → artifacts/TipJar.json
│   ├── deploy.js            # deploy the contract (+ --dry-run)
│   └── sync-frontend-abi.js # copy the compiled ABI into frontend/config.js
├── frontend/
│   ├── index.html           # static dApp: Tips / Leaderboard / Swap / Bridge / Prices
│   └── config.js            # network, QWAP addresses, ABI, contract address (auto-filled on deploy)
├── artifacts/TipJar.json    # compiled ABI + bytecode (generated)
├── qms.config.js            # network + deployer config
├── package.json
└── README.md
```

No private key is stored anywhere in this project.

## Deploy

Prerequisites: Node.js 18+ and `npm install` in this folder.

```bash
npm install
node scripts/compile.js            # verify the contract compiles
node scripts/deploy.js --dry-run   # checks chain, balance, gas estimate — sends nothing
```

Dry-run result (verified 9 Dec 2026): connected to the QMS network
(chain 19480), deploy gas estimate **1,479,431 units**.
Read-only checks verified the same day: QWAP quotes via RPC
(1 QMS → 0.496901 USDC, 1 QMS → 0.496306 USDT) and CoinGecko public API
(BTC $49,684, ETH $1,474.91 at time of check — live values, never
hardcoded). No transaction was sent during testing.

Deployment is signed by the project owner from their own wallet,
outside this repository. The deploy script writes `deployment.json` and
fills the contract address into `frontend/config.js` automatically. Then
serve `frontend/` as a static site (any static host) and open
`index.html`.

## 90-day plan

**Milestone 1 — Days 0–30: Ship the jar, the Yaps, and the trade.**
Deploy `TipJar` on QMS, publish the frontend as a static demo
(Tips + Leaderboard + Swap + Prices tabs; Bridge honestly marked Coming
Soon), onboard the first 5 creators (each with a claimed handle + public
tip page), and dogfood it with tips. Share the demo with the QMS
community and apply the learnings to the Builder Program application.

**Milestone 2 — Days 31–60: Money in, money out, together.**
- Team tip jar: a shared jar whose withdrawals need 2-of-3 multisig
  approval (inspired by the multisig-infrastructure trend in Cohort 1),
  for creator teams and communities.
- Sponsored leaderboards: implement the `SponsorPool` design from the
  InfoFi section — ecosystem projects fund a QMS reward pool for a
  creator leaderboard, split pro-rata by Yap points earned on-platform.
  Rewards are for activity inside QMS Tips only, never for posting on X.

**Milestone 3 — Days 61–90: Smarter, curated, and quantum-safe.**
- **Kaito Studio model:** a curated brand–creator marketplace — brands
  post a brief and a budget, creators apply, work is agreed up front and
  paid on completion. This is the post-Yaps lesson applied: paid work
  that is explicit and curated, not automatic points for posting.
- Post-quantum smart-account support (ERC-4337) for creator wallets,
  following QMS's direction on PQ smart accounts.
- AI-agent auto thank-you: a small agent that drafts a personal
  thank-you summary for each tipper from their on-chain tip history.
- Publish results (creators onboarded, tips sent, Yaps issued, swaps
  made) and present them to the QMS core team through the Builder Program.


## Quick start

To run the frontend locally, serve the static `frontend/` folder with any static file server, for example:

```bash
npx serve frontend
# or: python3 -m http.server 8000 --directory frontend
```

Then open the printed local address in your browser and connect a wallet on the QMS network (Chain ID 19480).

To compile the contract locally:

```bash
npm install
node scripts/compile.js
```

## Contributing

Contributions are welcome — especially small, focused improvements from new contributors. Please read [CONTRIBUTING.md](CONTRIBUTING.md) for the simple steps to fork, branch, make your change, and open a pull request.

## License

MIT License — see [LICENSE](LICENSE) for details.
