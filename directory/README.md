# OrgX

**Stop checking everything your AI agents hand you.**

Agents say "done". Then you read all of it, find what's missing and explain it again to the next one. Claude knows one part of your company, ChatGPT another, Codex a third. The only thing connecting them is you.

OrgX is the organization they share. Your goals, decisions, standards and proof live in one place, so work can move between people, agents, models and tools and still be the same work.

**Change the AI. Keep the organization.**

![An OrgX receipt for a sample project. The agent reports the work done. One requirement is marked met and one is not marked.](images/receipt.png)

*An OrgX receipt, with sample data. The agent said "done". One requirement was never marked.*

## What you can do

- **Pick up where another agent stopped.** Start from the goal, what was decided and what is still open.
- **Pass on what you decide here.** Save a decision from this chat so the next agent can find it, in whichever tool it runs.
- **Teach it once.** Save a correction as a rule, and OrgX checks later agent work against it, whichever model did it.
- **Turn a goal into a plan, and agree what "done" means.** Both are saved before anyone starts.
- **Put agents on it.** See the estimated cost, set a spending limit, then start.
- **See the proof, not only the claim.** Look at what was delivered, what was checked and what is missing.
- **Answer what needs you.** Each open decision comes with its context and a link to settle it.

Claude, ChatGPT, Claude Code, Codex, Cursor and OpenClaw can all connect to the same OrgX workspace. How much each one records still differs, and picking up work across some pairs of tools is in beta.

![An OrgX decision for a sample project, with a recommendation and what happens if it is approved or sent back.](images/decision.png)

*A decision waiting for you, with sample data.*

## Try asking

- "Pick up the launch work in OrgX. What did the last agent decide, and what's still open?"
- "We're going with annual pricing. Save that decision in OrgX for the next agent."
- "Plan our onboarding redesign in OrgX. Show me the plan before you save it."
- "Before anyone starts the launch page, help me write down what done means."
- "What did my agents finish this week, where is the proof, and what needs me?"
- "Remember this in OrgX: never quote a price without linking the pricing page."

## Commands

You can just ask, or type a command. Starting an agent and attaching proof run only when you type them.

| Command | What you get |
| --- | --- |
| `/orgx-work-brief:pick-up` | Where another agent or tool left off, and the next step |
| `/orgx-work-brief:save-decision` | A decision from this chat, saved for the next agent |
| `/orgx-work-brief:plan-goal` | A goal turned into a saved plan |
| `/orgx-work-brief:define-done` | A finish line agreed before the work starts |
| `/orgx-work-brief:start-work` | An agent on one task, inside a limit you set |
| `/orgx-work-brief:brief` | What needs you, what finished and what is stuck |
| `/orgx-work-brief:status` | Progress, blockers and decisions for one project |
| `/orgx-work-brief:save-rule` | A correction that later agent work is checked against |
| `/orgx-work-brief:attach-output` | A finished file or page attached to its task |

## Get started

1. Add the plugin and connect OrgX.
2. Sign in, or create an account at [useorgx.com](https://useorgx.com). It's free for one active project, with no card.
3. Ask Claude to plan your first goal.

Choose Read to look things up. Choose Operate to save decisions, plans, rules and proof, and to start agents. Your own Claude can work on tasks on any plan. Having OrgX run agents for you needs a paid plan, and that work uses your OrgX budget.

## You stay in control

- Claude shows you what it will save or start and waits for your yes.
- Claude doesn't approve or reject anything for you. You make those calls in OrgX.
- Once you have signed what done means in OrgX, Claude can't change it.
- Only the workspace owner can save rules.
- OrgX shows what was recorded there. Attached proof is for you to check, and a link by itself doesn't mean the work is correct.

## Data handling

Claude sends tool arguments to https://mcp.useorgx.com/claude. These can include search words, workspace and record IDs, reporting periods, the decisions, plans, criteria, rules and task instructions you save or start, and the titles and links you choose to share. OrgX returns workspace records you are allowed to see, stores what you save and may record usage. When you start an agent, OrgX sends the task to the AI model provider that runs it. Share only what is meant for the workspace. The plugin contains no local scripts, hooks, file upload or automatic retry.

[Documentation](https://docs.useorgx.com/docs/api/mcp-protocol) · [Privacy](https://useorgx.com/privacy) · [Terms](https://useorgx.com/terms) · [Support](https://useorgx.com/support)
