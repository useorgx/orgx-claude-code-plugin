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

Each of these uses several parts of OrgX in one request.

- **Start a project:** "Take our onboarding redesign from goal to done in OrgX. Plan it, agree the finish line with me, then price the work."
- **Run your day:** "Run my day in OrgX: what finished, what's stuck, what needs me, and which three tasks agents could start next."
- **Switch tools:** "Pick up the launch work in OrgX where the last agent stopped. Do the next task and save the proof."
- **Raise the bar:** "Check this week's finished work in OrgX against what we agreed. Turn my corrections into rules."
- **Pass it on:** "We're going with annual pricing. Save that decision in OrgX for the next agent."
- **Find more to hand over:** "Look at our open work in OrgX. What could agents take off my plate, and what would it cost?"

## Commands

You can just ask, or type a command. Running a project, starting an agent and attaching proof run only when you type them.

| Command | What you get |
| --- | --- |
| `/orgx-work-brief:run-project` | One goal taken from plan to checked work, with your yes before anything is saved or started |
| `/orgx-work-brief:next-moves` | The three most useful things to do in OrgX now, ready to start |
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
