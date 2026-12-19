# Contributing to QMS Tips

Thanks for your interest in QMS Tips! Contributions of all sizes are welcome — especially small, focused improvements that are easy to review. This guide is written so a first-time contributor can get started in a few minutes.

## Ways to help

- Fix typos or unclear documentation
- Pick up an issue labeled `good first issue`
- Test the frontend locally and report what you find
- Suggest small improvements in an issue before opening a pull request

## Before you start

1. Fork this repository and clone your fork.
2. Create a branch with a short name, for example `docs/readme-quick-start` or `fix/button-label`.
3. If your change is large or changes contract behavior, please open an issue first to discuss it.

## Local setup

```bash
npm install
node scripts/compile.js   # compile the contract
npx serve frontend        # run the frontend locally
```

Then open the printed local address and connect a wallet on the QMS network (Chain ID 19480) to try the app.

## Making your change

- Keep changes small and focused on one thing.
- Do not change contract behavior unless it was discussed in an issue first.
- Match the style of the surrounding code and docs.
- Run `node scripts/compile.js` again before submitting to make sure the contract still compiles.

## Opening a pull request

1. Push your branch to your fork.
2. Open a pull request against `main` in this repository.
3. In the description, say what you changed and why, and link the related issue if there is one (for example `Closes #1`).
4. A maintainer will review your pull request. Expect friendly feedback — thank you for contributing!
