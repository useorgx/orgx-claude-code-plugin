# OrgX Work Brief

Your AI agents say the work is done. You still have to find it, check it and work out what is waiting on you.

OrgX fixes that at both ends. You say what "done" means before the work starts, and OrgX keeps one record of what came back, whichever AI tool did it. This plugin brings both into Claude.

## Ask Claude

- "Before anyone starts the launch page task in OrgX, help me write down what done means."
- "Remember this in OrgX for next time: never quote a price without linking the pricing page."
- "What did my agents finish this week, where is the proof, and what needs me?"

## What it does

**Before the work**

- `/orgx-work-brief:define-done` agrees the finish line for an OrgX task, drawing on decisions you already made.
- `/orgx-work-brief:save-rule` turns a correction into a standing rule that later agent work in OrgX is checked against.

**After the work**

- `/orgx-work-brief:brief` shows what needs your answer and what finished recently. Ask for a day, a week or 30 days.
- `/orgx-work-brief:status` shows progress, blockers and open decisions for one piece of work. Give its name or a link.
- `/orgx-work-brief:attach-output` links a finished file or page to existing OrgX work for review. It may start a check that uses paid model time, so it runs only when you type it.

You can type a command or, for everything except attaching, just ask. Claude shows you the exact text and waits for your yes before it saves anything.

## What to expect

- It works with tasks that already exist in OrgX. It does not create work or start agents.
- If OrgX already holds a finish line for a task, Claude shows it and links you to OrgX to change it, rather than writing a second one.
- It shows work recorded in OrgX. Work your agents did elsewhere appears only if it was recorded there.
- Attached proof is there for you to check. A link by itself does not mean the work is correct.
- Claude does not approve or reject anything for you. You make those calls in OrgX.

## Get started

1. Add the plugin and connect the bundled OrgX connector.
2. Sign in, or create an account at [useorgx.com](https://useorgx.com). There is a free plan.
3. Choose Read to see briefs and progress. Saving criteria, rules or attachments also needs write access, and only the workspace owner can save rules.

## Data handling

Claude sends tool arguments to https://mcp.useorgx.com using the claude-code profile. These can include search words, workspace and record IDs, reporting periods, the criteria and rules you save, and the title and URL you choose to share. OrgX returns authorized workspace records to Claude, stores what you save on the matching task, workspace or work record and may record usage. Share only links intended for the workspace. The bundle contains no local scripts, hooks, file upload or automatic retry.

[Documentation](https://docs.useorgx.com/docs/api/mcp-protocol) · [Privacy](https://useorgx.com/privacy) · [Terms](https://useorgx.com/terms) · [Support](https://useorgx.com/support)
