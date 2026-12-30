---
name: cross-review
description: Have Codex automatically review what Claude Code writes in this repository, or review once. Use when the person asks to turn cross-review on or off, to have Codex or GPT review their work, or to connect Claude Code and Codex.
argument-hint: "[on | off | status | review] [model]"
allowed-tools: Bash(node:*)
---

# Cross-review

Claude Code writes. When it finishes a change, Codex reviews it, read-only, and its problems come straight back to be fixed. Nobody copies anything. It needs no OrgX account.

Run these in the person's repository:

- Turn it on: `node "${CLAUDE_PLUGIN_ROOT}/scripts/cross-review/cli.mjs" on --writer claude`
- Turn it off: `node "${CLAUDE_PLUGIN_ROOT}/scripts/cross-review/cli.mjs" off`
- See whether it is on: `node "${CLAUDE_PLUGIN_ROOT}/scripts/cross-review/cli.mjs" status`
- Review once, now: `node "${CLAUDE_PLUGIN_ROOT}/scripts/cross-review/cli.mjs" review --reviewer codex`

**Turning it on.** If the person named a model, add `--model <name>` spelled the way Codex spells it ("Astra" is `gpt-6.3-astra`). If they named a number of reviews, add `--rounds <1 to 5>`. Otherwise add nothing. Then tell them what it printed in two or three short sentences, and keep any step it leaves for them. If Codex is not installed, offer to install it with the command shown and wait for a yes. They sign in themselves with `! codex login`; never do it for them.

**Reviewing once.** Allow up to 15 minutes. Add `--ask "<what they wanted, in their words>"` when you know it, and `--base main` to cover the whole branch. Show what it found, check each problem against the code, and fix nothing until they say so. "Not reviewed" is not a pass: say so, and say why.
