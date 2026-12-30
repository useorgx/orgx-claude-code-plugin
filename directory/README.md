# OrgX

**Stop checking everything your AI agents hand you.**

Agents say "done". Then you read all of it, find what's missing and explain it again to the next one. Claude knows one part of your company, ChatGPT another, Codex a third. The only thing connecting them is you.

OrgX is the organization they share. Your goals, decisions, standards and proof live in one place, so work can move between people, agents, models and tools and still be the same work.

**Change the AI. Keep the organization.**

> **Sample receipt** · An agent reports that it fixed duplicate booking emails. The retry test passed. Two attempts produced one confirmation. The receipt shows one open question. What happens if the passenger cancels before the retry?

## What you can do

- **Pick up where another agent stopped.** Start from the goal, what was decided and what is still open.
- **Pass on what you decide here.** Save a decision from this chat so the next agent can find it, in whichever tool it runs.
- **Teach it once.** Save a correction as a rule, and OrgX checks later agent work against it, whichever model did it.
- **Turn a goal into a plan, and agree what "done" means.** Both are saved before anyone starts.
- **Put agents on it.** See the estimated cost, set a spending limit, then start.
- **See the proof, not only the claim.** Look at what was delivered, what was checked and what is missing.
- **See what needs your decision.** Find out why work is waiting and open the decision in OrgX when a link is available.

Claude, ChatGPT, Claude Code, Codex, Cursor and OpenClaw can all connect to the same OrgX workspace. How much each one records still differs, and picking up work across some pairs of tools is in beta.

> **Sample decision** · Should we contact passengers who got duplicate confirmations? Guest services recommends reassuring them they have just one reservation. If you approve, the team drafts a note for review.

## Try asking

Each of these uses several parts of OrgX in one request.

- **Start a project:** "Take our onboarding redesign from goal to done in OrgX. Plan it, agree the finish line with me, then price the work."
- **Run your day:** "Run my day in OrgX: what finished, what's stuck, what needs me, and which tasks agents could start next."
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

1. In Claude, add **Orgx Work Brief** and connect OrgX.
2. Sign in, or create an account at [useorgx.com](https://useorgx.com). It's free for one active project, with no card.
3. For a read-only first step, ask "What needs my attention in OrgX today?" If you're starting from scratch, ask Claude to plan your first goal.

Choose **Read** to look up work, check a plan and estimate costs. Choose **Operate** to save decisions, plans, rules and proof, and to start agents. Your own Claude can work on tasks on any plan. Agent runs use your OrgX budget, including any free credit.

**Already connected?** Your existing grant keeps its original access. To enable the new project tools, authorize OrgX again in Claude and review the permissions. Refreshing a token leaves access unchanged.

### What changed since 1.0.0

The plugin uses the same server address as version 1.0.0. With fresh consent, it offers six additional tools. Read access adds plan validation, readiness checks and cost estimates. Operate adds saving plans, recording decisions and starting individual tasks. The tools you see depend on the permissions you grant. If you decline, you can still draft a plan or decision in chat.

## You stay in control

- Claude shows you what it will save or start and waits for your yes.
- Claude doesn't approve or reject anything for you. You make those calls in OrgX.
- Once you have signed what done means in OrgX, Claude can't change it.
- Only the workspace owner can save rules.
- OrgX shows what was recorded there. Attached proof is for you to check, and a link by itself doesn't mean the work is correct.

## Data handling

When you attach proof, Claude explains the possible cost and asks you to confirm. After saving the link, OrgX may send the output's name, type, URL and linked work ID to a model provider for an automatic check. This check may incur costs.

Claude sends tool arguments to `https://mcp.useorgx.com/mcp?profile=claude-code`. These can include search words, workspace and record IDs, reporting periods, the decisions, plans, criteria, rules and task instructions you save or start, and the titles and links you choose to share. OrgX returns workspace records you are allowed to see, stores what you save and may record usage. When you start an agent, OrgX sends the task to the AI model provider that runs it. Share only what is meant for the workspace. The plugin contains no local scripts, hooks, file upload or automatic retry.

[Support](https://useorgx.com/support) · [Privacy](https://useorgx.com/privacy) · [Terms](https://useorgx.com/terms) · [MCP API reference](https://docs.useorgx.com/docs/api/mcp-protocol)
